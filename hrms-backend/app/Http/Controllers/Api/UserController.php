<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    /**
     * Display a listing of the users with searching, filtering, sorting, and pagination.
     */
    public function index(Request $request)
    {
        $query = User::query();

        // Search by keyword across multiple columns
        if ($request->filled('search')) {
            $search = trim($request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('designation', 'like', "%{$search}%")
                  ->orWhere('department', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        // Filter by role
        if ($request->filled('role') && $request->role !== 'all') {
            $query->where('role', $request->role);
        }

        // Filter by status
        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        // Filter by department
        if ($request->filled('department') && $request->department !== 'all') {
            $query->where('department', $request->department);
        }

        // Filter by employment type
        if ($request->filled('employment_type') && $request->employment_type !== 'all') {
            $query->where('employment_type', $request->employment_type);
        }

        // Sorting
        $sortBy = $request->input('sort_by', 'created_at');
        $sortOrder = strtolower($request->input('sort_order', 'desc')) === 'asc' ? 'asc' : 'desc';
        $allowedSorts = [
            'id', 'name', 'email', 'role', 'department',
            'designation', 'status', 'joining_date', 'created_at', 'salary'
        ];

        if (in_array($sortBy, $allowedSorts, true)) {
            $query->orderBy($sortBy, $sortOrder);
        } else {
            $query->latest();
        }

        // Return all records (for CSV export or full dropdowns)
        if ($request->has('all') && $request->boolean('all')) {
            $users = $query->get();
            return response()->json([
                'status' => true,
                'data' => $users,
                'total' => $users->count()
            ]);
        }

        // Paginated list
        $perPage = (int) $request->input('per_page', 10);
        $users = $query->paginate($perPage);

        return response()->json([
            'status' => true,
            'data' => $users->items(),
            'pagination' => [
                'current_page' => $users->currentPage(),
                'last_page' => $users->lastPage(),
                'per_page' => $users->perPage(),
                'total' => $users->total(),
                'from' => $users->firstItem(),
                'to' => $users->lastItem(),
            ]
        ]);
    }

    /**
     * Get aggregate statistics for the HR dashboard & User Management cards.
     */
    public function stats()
    {
        $totalUsers = User::count();
        $activeUsers = User::where('status', 'active')->count();
        $inactiveUsers = User::where('status', 'inactive')->count();
        $suspendedUsers = User::where('status', 'suspended')->count();

        $adminsCount = User::where('role', 'admin')->count();
        $employeesCount = User::where('role', 'employee')->count();
        $regularUsersCount = User::where('role', 'user')->count();

        $newJoinersThisMonth = User::whereMonth('joining_date', now()->month)
            ->whereYear('joining_date', now()->year)
            ->count();

        // Department breakdown
        $departmentStats = User::selectRaw('department, count(*) as count')
            ->whereNotNull('department')
            ->where('department', '!=', '')
            ->groupBy('department')
            ->orderBy('count', 'desc')
            ->get();

        return response()->json([
            'status' => true,
            'stats' => [
                'total_users' => $totalUsers,
                'active_users' => $activeUsers,
                'inactive_users' => $inactiveUsers,
                'suspended_users' => $suspendedUsers,
                'admins_count' => $adminsCount,
                'employees_count' => $employeesCount,
                'regular_users_count' => $regularUsersCount,
                'new_joiners_this_month' => $newJoinersThisMonth,
                'departments_count' => $departmentStats->count(),
                'department_distribution' => $departmentStats,
            ]
        ]);
    }

    /**
     * Store a newly created user in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'password' => 'required|string|min:6',
            'role' => 'required|in:admin,employee,user',
            'phone' => 'nullable|string|max:25',
            'gender' => 'nullable|in:male,female,other',
            'dob' => 'nullable|date',
            'department' => 'nullable|string|max:100',
            'designation' => 'nullable|string|max:100',
            'employment_type' => 'nullable|in:full-time,part-time,contract,intern',
            'joining_date' => 'nullable|date',
            'salary' => 'nullable|numeric|min:0',
            'status' => 'nullable|in:active,inactive,suspended',
            'address' => 'nullable|string|max:500',
            'city' => 'nullable|string|max:100',
            'state' => 'nullable|string|max:100',
            'country' => 'nullable|string|max:100',
            'pincode' => 'nullable|string|max:20',
            'avatar' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validation Error',
                'errors' => $validator->errors()
            ], 422);
        }

        $userData = [
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role,
            'phone' => $request->phone,
            'gender' => $request->gender,
            'dob' => $request->dob,
            'department' => $request->department ?? 'Engineering',
            'designation' => $request->designation,
            'employment_type' => $request->employment_type ?? 'full-time',
            'joining_date' => $request->joining_date ?? now()->toDateString(),
            'salary' => $request->salary,
            'status' => $request->status ?? 'active',
            'address' => $request->address,
            'city' => $request->city,
            'state' => $request->state,
            'country' => $request->country ?? 'United States',
            'pincode' => $request->pincode,
        ];

        if ($request->hasFile('avatar')) {
            $avatarPath = $request->file('avatar')->store('avatars', 'public');
            $userData['avatar'] = $avatarPath;
        }

        $user = User::create($userData);

        return response()->json([
            'status' => true,
            'message' => 'User created successfully',
            'user' => $user
        ], 201);
    }

    /**
     * Display the specified user.
     */
    public function show($id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'status' => false,
                'message' => 'User not found'
            ], 404);
        }

        return response()->json([
            'status' => true,
            'user' => $user
        ]);
    }

    /**
     * Update the specified user in storage.
     */
    public function update(Request $request, $id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'status' => false,
                'message' => 'User not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => ['required', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'password' => 'nullable|string|min:6',
            'role' => 'required|in:admin,employee,user',
            'phone' => 'nullable|string|max:25',
            'gender' => 'nullable|in:male,female,other',
            'dob' => 'nullable|date',
            'department' => 'nullable|string|max:100',
            'designation' => 'nullable|string|max:100',
            'employment_type' => 'nullable|in:full-time,part-time,contract,intern',
            'joining_date' => 'nullable|date',
            'salary' => 'nullable|numeric|min:0',
            'status' => 'nullable|in:active,inactive,suspended',
            'address' => 'nullable|string|max:500',
            'city' => 'nullable|string|max:100',
            'state' => 'nullable|string|max:100',
            'country' => 'nullable|string|max:100',
            'pincode' => 'nullable|string|max:20',
            'avatar' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validation Error',
                'errors' => $validator->errors()
            ], 422);
        }

        $userData = [
            'name' => $request->name,
            'email' => $request->email,
            'role' => $request->role,
            'phone' => $request->phone,
            'gender' => $request->gender,
            'dob' => $request->dob,
            'department' => $request->department,
            'designation' => $request->designation,
            'employment_type' => $request->employment_type,
            'joining_date' => $request->joining_date,
            'salary' => $request->salary,
            'status' => $request->status ?? $user->status,
            'address' => $request->address,
            'city' => $request->city,
            'state' => $request->state,
            'country' => $request->country,
            'pincode' => $request->pincode,
        ];

        if ($request->filled('password')) {
            $userData['password'] = Hash::make($request->password);
        }

        if ($request->hasFile('avatar')) {
            if ($user->avatar && !str_starts_with($user->avatar, 'http')) {
                Storage::disk('public')->delete($user->avatar);
            }
            $avatarPath = $request->file('avatar')->store('avatars', 'public');
            $userData['avatar'] = $avatarPath;
        }

        $user->update($userData);

        return response()->json([
            'status' => true,
            'message' => 'User updated successfully',
            'user' => $user->fresh()
        ]);
    }

    /**
     * Remove the specified user from storage.
     */
    public function destroy($id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'status' => false,
                'message' => 'User not found'
            ], 404);
        }

        $currentUser = Auth::guard('api')->user();

        // Prevent admin from deleting their own active account
        if ($currentUser && $currentUser->id === $user->id) {
            return response()->json([
                'status' => false,
                'message' => 'You cannot delete your own account while logged in.'
            ], 400);
        }

        if ($user->avatar && !str_starts_with($user->avatar, 'http')) {
            Storage::disk('public')->delete($user->avatar);
        }

        $user->delete();

        return response()->json([
            'status' => true,
            'message' => 'User deleted successfully'
        ]);
    }

    /**
     * Toggle or set status for a user.
     */
    public function toggleStatus(Request $request, $id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'status' => false,
                'message' => 'User not found'
            ], 404);
        }

        $currentUser = Auth::guard('api')->user();
        if ($currentUser && $currentUser->id === $user->id) {
            return response()->json([
                'status' => false,
                'message' => 'You cannot change your own active status.'
            ], 400);
        }

        $newStatus = $request->input('status');
        if (!$newStatus) {
            $newStatus = $user->status === 'active' ? 'inactive' : 'active';
        }

        if (!in_array($newStatus, ['active', 'inactive', 'suspended'], true)) {
            return response()->json([
                'status' => false,
                'message' => 'Invalid status value. Allowed: active, inactive, suspended.'
            ], 422);
        }

        $user->update(['status' => $newStatus]);

        return response()->json([
            'status' => true,
            'message' => "User status changed to {$newStatus}",
            'user' => $user
        ]);
    }

    /**
     * Bulk delete selected users.
     */
    public function bulkDelete(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'ids' => 'required|array|min:1',
            'ids.*' => 'exists:users,id'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Invalid IDs provided',
                'errors' => $validator->errors()
            ], 422);
        }

        $currentUserId = Auth::guard('api')->id();
        $targetIds = array_filter($request->ids, fn($id) => (int)$id !== (int)$currentUserId);

        // Delete avatars
        $usersToDelete = User::whereIn('id', $targetIds)->get();
        foreach ($usersToDelete as $u) {
            if ($u->avatar && !str_starts_with($u->avatar, 'http')) {
                Storage::disk('public')->delete($u->avatar);
            }
        }

        $deletedCount = User::whereIn('id', $targetIds)->delete();

        return response()->json([
            'status' => true,
            'message' => "Successfully deleted {$deletedCount} users."
        ]);
    }

    /**
     * Bulk update status of selected users.
     */
    public function bulkStatus(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'ids' => 'required|array|min:1',
            'ids.*' => 'exists:users,id',
            'status' => 'required|in:active,inactive,suspended'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $currentUserId = Auth::guard('api')->id();
        // Protect current admin from locking themselves out
        $targetIds = array_filter($request->ids, fn($id) => (int)$id !== (int)$currentUserId);

        $updatedCount = User::whereIn('id', $targetIds)->update(['status' => $request->status]);

        return response()->json([
            'status' => true,
            'message' => "Successfully updated {$updatedCount} users to {$request->status}."
        ]);
    }
}
