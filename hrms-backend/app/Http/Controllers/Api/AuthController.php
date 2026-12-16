<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class AuthController extends Controller
{
    /**
     * Handle user registration.
     */
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'password' => 'required|string|min:6',
            'role' => 'nullable|in:admin,employee,user',
            'phone' => 'nullable|string|max:25',
            'department' => 'nullable|string|max:100',
            'designation' => 'nullable|string|max:100',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validation Error',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role ?? 'employee',
            'phone' => $request->phone,
            'department' => $request->department ?? 'Engineering',
            'designation' => $request->designation ?? 'Software Engineer',
            'status' => 'active',
            'employment_type' => 'full-time',
            'joining_date' => now()->toDateString(),
        ]);

        $token = Auth::guard('api')->login($user);

        return response()->json([
            'status' => true,
            'message' => 'User registered successfully',
            'access_token' => $token,
            'token_type' => 'Bearer',
            'expires_in' => Auth::guard('api')->factory()->getTTL() * 60,
            'user' => $user,
        ], 201);
    }

    /**
     * Handle user authentication and return JWT token.
     */
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'nullable|string',
            'username' => 'nullable|string',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $loginIdentifier = $request->email ?? $request->username;

        if (!$loginIdentifier) {
            return response()->json([
                'status' => false,
                'message' => 'Please provide an email or username'
            ], 422);
        }

        $credentials = ['email' => $loginIdentifier, 'password' => $request->password];

        if (!$token = Auth::guard('api')->attempt($credentials)) {
            // Attempt to match by name/username
            $userByName = User::where('name', $loginIdentifier)->first();
            if ($userByName && Hash::check($request->password, $userByName->password)) {
                $token = Auth::guard('api')->login($userByName);
            } else {
                return response()->json([
                    'status' => false,
                    'message' => 'Invalid credentials. Please check your email and password.'
                ], 401);
            }
        }

        $user = Auth::guard('api')->user();

        // Check if user is active
        if ($user->status === 'inactive' || $user->status === 'suspended') {
            Auth::guard('api')->logout();
            return response()->json([
                'status' => false,
                'message' => 'Your account is ' . $user->status . '. Please contact your HR administrator.'
            ], 403);
        }

        return $this->respondWithToken($token, 'Login successful');
    }

    /**
     * Get the authenticated user profile.
     */
    public function profile()
    {
        $user = Auth::guard('api')->user();

        if (!$user) {
            return response()->json([
                'status' => false,
                'message' => 'Unauthenticated.'
            ], 401);
        }

        return response()->json([
            'status' => true,
            'user' => $user
        ]);
    }

    /**
     * Update current authenticated user's profile.
     */
    public function updateProfile(Request $request)
    {
        $user = Auth::guard('api')->user();

        if (!$user) {
            return response()->json([
                'status' => false,
                'message' => 'Unauthenticated.'
            ], 401);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => ['required', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'phone' => 'nullable|string|max:25',
            'gender' => 'nullable|string|in:male,female,other',
            'dob' => 'nullable|date',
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

        $data = $request->only([
            'name', 'email', 'phone', 'gender', 'dob',
            'address', 'city', 'state', 'country', 'pincode',
        ]);

        if ($request->hasFile('avatar')) {
            if ($user->avatar && !str_starts_with($user->avatar, 'http')) {
                Storage::disk('public')->delete($user->avatar);
            }
            $avatarPath = $request->file('avatar')->store('avatars', 'public');
            $data['avatar'] = $avatarPath;
        }

        $user->update($data);

        return response()->json([
            'status' => true,
            'message' => 'Profile updated successfully',
            'user' => $user->fresh()
        ]);
    }

    /**
     * Change password for authenticated user.
     */
    public function changePassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'current_password' => 'required|string',
            'password' => 'required|string|min:6|confirmed',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validation Error',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = Auth::guard('api')->user();

        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json([
                'status' => false,
                'message' => 'Current password does not match.'
            ], 422);
        }

        $user->update([
            'password' => Hash::make($request->password)
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Password updated successfully'
        ]);
    }

    /**
     * Refresh an expired JWT token.
     */
    public function refresh()
    {
        try {
            $newToken = Auth::guard('api')->refresh();
            return $this->respondWithToken($newToken, 'Token refreshed');
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Could not refresh token: ' . $e->getMessage()
            ], 401);
        }
    }

    /**
     * Log the user out (Invalidate the token).
     */
    public function logout()
    {
        try {
            Auth::guard('api')->logout();
        } catch (\Exception $e) {
            // Ignore error if token already expired
        }

        return response()->json([
            'status' => true,
            'message' => 'Logged out successfully'
        ]);
    }

    /**
     * Get the token array structure.
     */
    protected function respondWithToken($token, $message = 'Success')
    {
        return response()->json([
            'status' => true,
            'message' => $message,
            'access_token' => $token,
            'token_type' => 'Bearer',
            'expires_in' => Auth::guard('api')->factory()->getTTL() * 60,
            'user' => Auth::guard('api')->user()
        ]);
    }
}
