import { Injectable, NotFoundException } from '@nestjs/common';
import { Task } from './task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { TaskRepository } from './task.repository';
import { TaskStatus } from './task-status.enum';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { GetTasksFilterDto } from './dto/get-tasks-filter.dto';
import { User } from '../auth/user.entity';

@Injectable()
export class TasksService {
    constructor(private readonly taskRepository: TaskRepository) {}

    async getTaskById(id: string, user: User): Promise<Task> {
        //return this.taskRepository.findById(id, user);
        return this.taskRepository.findById(id, user);
    }

    async createTask(createTaskDto: CreateTaskDto, user: User): Promise<Task> {
        return this.taskRepository.createTask(createTaskDto, user);
    }

    async deleteTask(id: string, user: User): Promise<void> {
        return this.taskRepository.deleteTask(id, user);
    }

    async updateTaskStatus(id: string, updateTaskStatusDto: UpdateTaskStatusDto, user: User): Promise<Task> {
        return this.taskRepository.updateTaskStatus(id, updateTaskStatusDto, user);
    }

    getTasksWithFilters(filterDto: GetTasksFilterDto, user: User): Promise<Task[]> {
        return this.taskRepository.getTasksWithFilters(filterDto, user);
    }
}
