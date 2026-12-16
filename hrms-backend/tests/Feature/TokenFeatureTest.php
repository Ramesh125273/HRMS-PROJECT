<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\Task;
use App\Models\Token;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TokenFeatureTest extends TestCase
{
    use RefreshDatabase;

    public function test_employee_can_create_token_assigned_to_project_and_task(): void
    {
        $employee = User::factory()->create([
            'name' => 'Sophia Martinez',
            'role' => 'employee',
        ]);

        $project = Project::create([
            'name' => 'HRMS Portal',
            'code' => 'HRMS-01',
            'status' => 'active',
        ]);

        $task = Task::create([
            'project_id' => $project->id,
            'title' => 'Fix Payroll Export',
            'assigned_to' => $employee->id,
            'priority' => 'high',
            'status' => 'in_progress',
        ]);

        $response = $this->postJson('/api/tokens', [
            'title' => 'CSV export times out on large payroll',
            'description' => 'Timeout after 30s when exporting 500 records.',
            'category' => 'bug',
            'priority' => 'high',
            'status' => 'open',
            'created_by' => $employee->id,
            'project_id' => $project->id,
            'task_id' => $task->id,
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.token_number', 'TKN-0001')
            ->assertJsonPath('data.creator.id', $employee->id)
            ->assertJsonPath('data.project.id', $project->id)
            ->assertJsonPath('data.task.id', $task->id);

        $this->assertDatabaseHas('tokens', [
            'token_number' => 'TKN-0001',
            'created_by' => $employee->id,
            'project_id' => $project->id,
            'task_id' => $task->id,
            'status' => 'open',
        ]);
    }

    public function test_cannot_link_task_from_a_different_project(): void
    {
        $employee = User::factory()->create(['role' => 'employee']);

        $projectA = Project::create(['name' => 'Project A', 'code' => 'PRJ-A', 'status' => 'active']);
        $projectB = Project::create(['name' => 'Project B', 'code' => 'PRJ-B', 'status' => 'active']);

        $taskInB = Task::create([
            'project_id' => $projectB->id,
            'title' => 'Task in B',
            'priority' => 'medium',
            'status' => 'pending',
        ]);

        $response = $this->postJson('/api/tokens', [
            'title' => 'Mismatched project and task',
            'priority' => 'medium',
            'created_by' => $employee->id,
            'project_id' => $projectA->id,
            'task_id' => $taskInB->id,
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['task_id']);
    }

    public function test_can_filter_update_and_delete_tokens(): void
    {
        $emp1 = User::factory()->create(['name' => 'Alice', 'role' => 'employee']);
        $emp2 = User::factory()->create(['name' => 'Bob', 'role' => 'employee']);
        $project = Project::create(['name' => 'Alpha', 'code' => 'ALP', 'status' => 'active']);
        $task = Task::create([
            'project_id' => $project->id,
            'title' => 'Build Login',
            'priority' => 'medium',
            'status' => 'pending',
        ]);

        $t1 = Token::create([
            'title' => 'Token One',
            'priority' => 'high',
            'status' => 'open',
            'created_by' => $emp1->id,
            'project_id' => $project->id,
            'task_id' => $task->id,
        ]);

        Token::create([
            'title' => 'Token Two',
            'priority' => 'low',
            'status' => 'resolved',
            'created_by' => $emp2->id,
            'project_id' => $project->id,
            'task_id' => $task->id,
        ]);

        $listRes = $this->getJson("/api/tokens?created_by={$emp1->id}&project_id={$project->id}&task_id={$task->id}");
        $listRes->assertStatus(200)
            ->assertJsonCount(1, 'data.data')
            ->assertJsonPath('data.data.0.id', $t1->id)
            ->assertJsonPath('summary.total', 2)
            ->assertJsonPath('summary.open', 1)
            ->assertJsonPath('summary.resolved', 1);

        $updateRes = $this->putJson("/api/tokens/{$t1->id}", [
            'title' => 'Token One Updated',
            'priority' => 'critical',
            'status' => 'resolved',
            'created_by' => $emp1->id,
            'project_id' => $project->id,
            'task_id' => $task->id,
        ]);

        $updateRes->assertStatus(200)
            ->assertJsonPath('data.status', 'resolved')
            ->assertJsonPath('data.priority', 'critical');

        $this->assertNotNull($t1->fresh()->resolved_at);

        $deleteRes = $this->deleteJson("/api/tokens/{$t1->id}");
        $deleteRes->assertStatus(200);
        $this->assertDatabaseMissing('tokens', ['id' => $t1->id]);
    }
}
