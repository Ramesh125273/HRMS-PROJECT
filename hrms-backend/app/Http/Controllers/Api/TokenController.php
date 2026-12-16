<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use App\Models\Token;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class TokenController extends Controller
{
    /**
     * Display a paginated listing of tokens with filters, search, and summary counts.
     */
     

    public function index(Request $request)
    {
    
        $query = Token::with([
            'creator:id,name,email,department,designation,avatar',
            'assignedUser:id,name,email,department,designation,avatar',
            'project:id,name,code,status',
            'task:id,project_id,title,status,priority,assigned_to',
            'task.assignedUser:id,name,email,avatar',
        ]);

        if ($request->filled('search')) {
            $search = trim($request->search);
            $query->where(function ($q) use ($search) {
                $q->where('token_number', 'like', "%{$search}%")
                ->orWhere('title', 'like', "%{$search }%")
                ->orWhere('description', 'like', "%{$search }%")
                ->orWhereHas('creator', function ($cq) use ($search) {
                    orWhere('email', 'like', "%{$search}%");
                })->
                 orWhereHas('project', function ($pq) use ($search) {
                        $pq->where('name', 'like', "%{$search}%")
                            ->orWhere('code', 'like', "%{$search}%");
                })->
                  orWhereHas('task', function ($tq) use ($search) {
                        $tq->where('title', 'like', "%{$search}%");
                    });
            });
        }

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('priority') && $request->priority !== 'all') {
            $query->where('priority', $request->priority);
        }

        if ($request->filled('category') && $request->category !== 'all') {
            $query->where('category', $request->category);
        }

        if ($request->filled('created_by') && $request->created_by !== 'all') {
            $query->where('created_by', $request->created_by);
        }

        if ($request->filled('assigned_to') && $request->assigned_to !== 'all') {
            $query->where('assigned_to', $request->assigned_to);
        }

        if ($request->filled('project_id') && $request->project_id !== 'all') {
            $query->where('project_id', $request->project_id);
        }

        if ($request->filled('task_id') && $request->task_id !== 'all') {
            $query->where('task_id', $request->task_id);
        }

        $perPage = (int) $request->input('per_page', 10);
        $tokens = $query->orderBy('id', 'desc')->paginate($perPage);

        $summary = [
            'total' => Token::count(),
            'open' => Token::where('status', 'open')->count(),
            'in_progress' => Token::where('status', 'in_progress')->count(),
            'resolved' => Token::where('status', 'resolved')->count(),
            'closed' => Token::where('status', 'closed')->count(),
        ];

        return response()->json([
            'success' => true,
            'message' => 'Tokens fetched successfully',
            'data' => $tokens,
            'summary' => $summary,
        ]);
    }

    /**
     * Store a newly created token linked to employee, project, and task.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'category' => 'nullable|in:bug,feature,support,access,other',
            'priority' => 'required|in:low,medium,high,critical',
            'status' => 'nullable|in:open,in_progress,resolved,closed',
            'created_by' => 'nullable|integer|exists:users,id',
            'assigned_to' => 'nullable|integer|exists:users,id',
            'project_id' => 'nullable|integer|exists:projects,id',
            'task_id' => 'nullable|integer|exists:tasks,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $projectId = $request->project_id ? (int) $request->project_id : null;
        $taskId = $request->task_id ? (int) $request->task_id : null;
        
        if ($taskId) {
            $task = Task::find($taskId);
            if ($task && $task->project_id) {
                if ($projectId && (int) $task->project_id !== $projectId ) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Validation failed',
                        'errors' => ['task_id' => ['Selected task does not belong to the selected project.']
                          ],
                    ], 422);
                }

                if (!projectId) { 
                    $projectId = (int) $task->project_id;
                    }
            }
        }
          

       
        $createdBy = $request->created_by ? (int) $request->created_by : Auth::guard('api')->id();
        $status = $request->status ?: 'open';

        $token = Token::create([
            'title' => trim($request->title),
            'description' => $request->description,
            'category' => $request->category ?: 'support',
            'priority' => $request->priority,
            'status' => $status,
            'created_by' => $createdBy,
            'assigned_to' => $request->assigned_to ? (int) $request->assigned_to : null,
            'project_id' => $projectId,
            'task_id' => $taskId,
            'resolved_at' => in_array($status, ['resolved', 'closed'], true) ? now() : null,
        ]);

        $token->refresh();
        $token->load([
            'creator:id,name,email,department,designation,avatar',
            'assignedUser:id,name,email,department,designation,avatar',
            'project:id,name,code,status',
            'task:id,project_id,title,status,priority,assigned_to',
            'task.assignedUser:id,name,email,avatar',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Token created successfully',
            'data' => $token,
        ], 201);
    }

    /**
     * Display the specified token with employee, project, and task details.
     */
    public function show($id)
    {
        $token = Token::with([
            'creator:id,name,email,department,designation,avatar',
            'assignedUser:id,name,email,department,designation,avatar',
            'project:id,name,code,status,manager_id',
            'project.employees:id,name,email,department,designation,avatar',
            'task:id,project_id,title,description,status,priority,assigned_to,start_date,due_date',
            'task.assignedUser:id,name,email,department,designation,avatar',
        ])->find($id);

        if (!$token) {
            return response()->json([
                'success' => false,
                'message' => 'Token not found',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $token,
        ]);
    }

    /**
     * Update the specified token.
     */
    public function update(Request $request, $id)
    {
        $token = Token::find($id);

        if (!$token) {
            return response()->json([
                'success' => false,
                'message' => 'Token not found',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'category' => 'nullable|in:bug,feature,support,access,other',
            'priority' => 'required|in:low,medium,high,critical',
            'status' => 'required|in:open,in_progress,resolved,closed',
            'created_by' => 'nullable|integer|exists:users,id',
            'assigned_to' => 'nullable|integer|exists:users,id',
            'project_id' => 'nullable|integer|exists:projects,id',
            'task_id' => 'nullable|integer|exists:tasks,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $projectId = $request->project_id ? (int) $request->project_id : null;
        $taskId = $request->task_id ? (int) $request->task_id : null;

        if ($taskId) {
            $task = Task::find($taskId);
            if ($task && $task->project_id) {
                if ($projectId && (int) $task->project_id !== $projectId) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Validation failed',
                        'errors' => [
                            'task_id' => ['Selected task does not belong to the selected project.'],
                        ],
                    ], 422);
                }
                if (!$projectId) {
                    $projectId = (int) $task->project_id;
                }
            }
        }

        $status = $request->status;
        $resolvedAt = $token->resolved_at;
        if (in_array($status, ['resolved', 'closed'], true)) {
            $resolvedAt = $resolvedAt ?? now();
        } else {
            $resolvedAt = null;
        }

        $token->update([
            'title' => trim($request->title),
            'description' => $request->description,
            'category' => $request->category ?: $token->category,
            'priority' => $request->priority,
            'status' => $status,
            'created_by' => $request->has('created_by')
                ? ($request->created_by ? (int) $request->created_by : null)
                : $token->created_by,
            'assigned_to' => $request->assigned_to ? (int) $request->assigned_to : null,
            'project_id' => $projectId,
            'task_id' => $taskId,
            'resolved_at' => $resolvedAt,
        ]);

        $token->load([
            'creator:id,name,email,department,designation,avatar',
            'assignedUser:id,name,email,department,designation,avatar',
            'project:id,name,code,status',
            'task:id,project_id,title,status,priority,assigned_to',
            'task.assignedUser:id,name,email,avatar',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Token updated successfully',
            'data' => $token,
        ]);
    }

    /**
     * Remove the specified token.
     */
    public function destroy($id)
    {
        $token = Token::find($id);

        if (!$token) {
            return response()->json([
                'success' => false,
                'message' => 'Token not found',
            ], 404);
        }

        $token->delete();

        return response()->json([
            'success' => true,
            'message' => 'Token deleted successfully',
        ]);
    }
}
