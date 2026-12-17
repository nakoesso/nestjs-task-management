import { Injectable, NotFoundException } from '@nestjs/common';
import { Task } from './task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { TaskRepository } from './task.repository';
import { TaskStatus } from './task-status.enum';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { GetTasksFilterDto } from './dto/get-tasks-filter.dto';

@Injectable()
export class TasksService {
    constructor(private readonly taskRepository: TaskRepository) {}

    async getTaskById(id: string): Promise<Task> {
       return this.taskRepository.findById(id);
    }

    async createTask(createTaskDto: CreateTaskDto): Promise<Task> {
        return this.taskRepository.createTask(createTaskDto);
    }

    async deleteTask(id: string): Promise<void> {
        return this.taskRepository.deleteTask(id);
    }

    async updateTaskStatus(id: string, updateTaskStatusDto: UpdateTaskStatusDto): Promise<Task> {
        return this.taskRepository.updateTaskStatus(id, updateTaskStatusDto);
    }

    getTasksWithFilters(filterDto: GetTasksFilterDto): Promise<Task[]> {
        return this.taskRepository.getTasksWithFilters(filterDto);
    }
}
