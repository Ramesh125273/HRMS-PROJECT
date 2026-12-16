<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ProjectController extends Controller
{
    /**
     * Display a listing of projects with assigned employees and task counts.
     */
    public function index(Request $request)
    {
        $query = Project::with([
            'manager:id,name,email,avatar',
            'employees:id,name,email,department,designation,avatar',
        ])->withCount(['tasks', 'tokens']);

        if ($request->filled('search')) {
            $search = trim($request->search);
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('code', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('employee_id') && $request->employee_id !== 'all') {
            $employeeId = $request->employee_id;
            $query->whereHas('employees', function ($q) use ($employeeId) {
                $q->where('users.id', $employeeId);
            });
        }

        $perPage = (int) $request->input('per_page', 10);
        $projects = $query->orderBy('id', 'desc')->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Projects fetched successfully',
            'data' => $projects,
        ]);
    }

    /**
     * Store a newly created project and sync assigned employees.
     */
    public function store(Request $request)
    {
        $validator = $this->validateProject($request);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $project = Project::create($this->extractProjectData($request));

        if ($request->has('employee_ids')) {
            $project->employees()->sync($request->input('employee_ids') ?? []);
        }

        $project->load([
            'manager:id,name,email,avatar',
            'employees:id,name,email,department,designation,avatar',
        ])->loadCount('tasks');

        return response()->json([
            'success' => true,
            'message' => 'Project created successfully',
            'data' => $project,
        ], 201);
    }

    /**
     * Display the specified project with employees and tasks.
     */
    public function show($id)
    {
        $project = Project::with([
            'manager:id,name,email,avatar,department,designation',
            'employees:id,name,email,department,designation,avatar',
            'tasks.assignedUser:id,name,email,department,designation,avatar',
            'tokens.creator:id,name,email,department,designation,avatar',
            'tokens.assignedUser:id,name,email,department,designation,avatar',
            'tokens.task:id,title,status,priority',
        ])->withCount(['tasks', 'tokens'])->find($id);

        if (!$project) {
            return response()->json([
                'success' => false,
                'message' => 'Project not found',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $project,
        ]);
    }

    /**
     * Update the specified project and its assigned employees.
     */
    public function update(Request $request, $id)
    {
        $project = Project::find($id);

        if (!$project) {
            return response()->json([
                'success' => false,
                'message' => 'Project not found',
            ], 404);
        }

        $validator = $this->validateProject($request, $project->id);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $project->update($this->extractProjectData($request));

        if ($request->has('employee_ids')) {
            $project->employees()->sync($request->input('employee_ids') ?? []);
        }

        $project->load([
            'manager:id,name,email,avatar',
            'employees:id,name,email,department,designation,avatar',
        ])->loadCount('tasks');

        return response()->json([
            'success' => true,
            'message' => 'Project updated successfully',
            'data' => $project,
        ]);
    }

    /**
     * Remove the specified project.
     */
    public function destroy($id)
    {
        $project = Project::find($id);

        if (!$project) {
            return response()->json([
                'success' => false,
                'message' => 'Project not found',
            ], 404);
        }

        $project->delete();

        return response()->json([
            'success' => true,
            'message' => 'Project deleted successfully',
        ]);
    }

    private function validateProject(Request $request, ?int $projectId = null)
    {
        $uniqueCodeRule = $projectId
            ? "nullable|string|max:50|unique:projects,code,{$projectId}"
            : 'nullable|string|max:50|unique:projects,code';

        return Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'code' => $uniqueCodeRule,
            'description' => 'nullable|string',
            'status' => 'required|in:planned,active,on_hold,completed',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'manager_id' => 'nullable|integer|exists:users,id',
            'employee_ids' => 'nullable|array',
            'employee_ids.*' => 'integer|exists:users,id',
        ]);
    }

    private function extractProjectData(Request $request): array
    {
        return [
            'name' => trim($request->name),
            'code' => $request->filled('code') ? strtoupper(trim($request->code)) : null,
            'description' => $request->description,
            'status' => $request->status,
            'start_date' => $request->start_date ?: null,
            'end_date' => $request->end_date ?: null,
            'manager_id' => $request->manager_id ?: null,
        ];
    }
}
