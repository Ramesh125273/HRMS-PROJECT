<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Validator;

class TaskController extends Controller
{
    /**
     * Get list of employees/users for task assignment dropdown.
     */
    public function getEmployees(Request $request)
    {
        $query = User::select('id', 'name', 'email', 'role', 'department', 'designation', 'avatar')
            ->orderBy('name', 'asc');

        if ($request->filled('project_id')) {
            $projectId = $request->project_id;
            $query->whereHas('projects', function ($q) use ($projectId) {
                $q->where('projects.id', $projectId);
            });
        }

        $employees = $query->get();

        return response()->json([
            'success' => true,
            'data' => $employees
        ]);
    }

    /**
     * Display a listing of tasks with search and filters.
     */
    public function index(Request $request)
    {
        $query = Task::with(['assignedUser', 'project:id,name,code,status'])->withCount('tokens');

        if ($request->filled('search')) {
            $search = trim($request->search);
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('priority') && $request->priority !== 'all') {
            $query->where('priority', $request->priority);
        }

        if ($request->filled('assigned_to') && $request->assigned_to !== 'all') {
            $query->where('assigned_to', $request->assigned_to);
        }

        if ($request->filled('project_id') && $request->project_id !== 'all') {
            $query->where('project_id', $request->project_id);
        }

        $perPage = $request->input('per_page', 10);
        $tasks = $query->orderBy('id', 'desc')->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Tasks fetched successfully',
            'data' => $tasks
        ]);
    }

    /**
     * Store a newly created task.
     */
    public function store(Request $request) 
    {
        $validator = Validator::make($request->all(), [
            'project_id' => 'nullable|integer|exists:projects,id',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'assigned_to' => 'nullable|integer|exists:users,id',
            'priority' => 'required|in:low,medium,high',
            'status' => 'required|in:pending,in_progress,completed',
            'start_date' => 'nullable|date',
            'due_date' => 'nullable|date|after_or_equal:start_date'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $data = [
            'project_id' => $request->project_id ?: null,
            'title' => $request->title,
            'description' => $request->description,
            'assigned_to' => $request->assigned_to ?: null,
            'priority' => $request->priority,
            'status' => $request->status,
            'start_date' => $request->start_date ?: null,
            'due_date' => $request->due_date ?: null,
        ];

        // If project_name exists in request and table supports it, include it
        if ($request->has('project_name') && Schema::hasColumn('tasks', 'project_name')) {
            $data['project_name'] = $request->project_name;
        }

        $task = Task::create($data);
        $task->load(['assignedUser', 'project:id,name,code,status']);

        return response()->json([
            'success' => true,
            'message' => 'Task created successfully',
            'data' => $task
        ], 201);   
    }

    /**
     * Display the specified task.
     */
    public function show($id)
    {
        $task = Task::with([
            'assignedUser',
            'project:id,name,code,status',
            'tokens.creator:id,name,email,department,designation,avatar',
            'tokens.assignedUser:id,name,email,department,designation,avatar',
            'tokens.project:id,name,code',
        ])->withCount('tokens')->find($id);

        if (!$task) {
            return response()->json([
                'success' => false,
                'message' => 'Task not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $task
        ]);
    }

    /**
     * Update the specified task.
     */
    public function update(Request $request, $id)
    {
        $task = Task::find($id);

        if (!$task) {
            return response()->json([
                'success' => false,
                'message' => 'Task not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'project_id' => 'nullable|integer|exists:projects,id',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'assigned_to' => 'nullable|integer|exists:users,id',
            'priority' => 'required|in:low,medium,high',
            'status' => 'required|in:pending,in_progress,completed',
            'start_date' => 'nullable|date',
            'due_date' => 'nullable|date|after_or_equal:start_date',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $data = [
            'project_id' => $request->project_id ?: null,
            'title' => $request->title,
            'description' => $request->description,
            'assigned_to' => $request->assigned_to ?: null,
            'priority' => $request->priority,
            'status' => $request->status,
            'start_date' => $request->start_date ?: null,
            'due_date' => $request->due_date ?: null,
        ];

        if ($request->has('project_name') && Schema::hasColumn('tasks', 'project_name')) {
            $data['project_name'] = $request->project_name;
        }

        $task->update($data);
        $task->load(['assignedUser', 'project:id,name,code,status']);

        return response()->json([
            'success' => true,
            'message' => 'Task updated successfully',
            'data' => $task
        ]);
    }

    /**
     * Remove the specified task.
     */
    public function destroy($id)
    {
        $task = Task::find($id);

        if (!$task) {
            return response()->json([
                'success' => false,
                'message' => 'Task not found'
            ], 404);
        }

        $task->delete();

        return response()->json([
            'success' => true,
            'message' => 'Task deleted successfully'
        ]);
    }
}
