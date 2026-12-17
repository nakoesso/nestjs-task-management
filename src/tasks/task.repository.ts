import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { DeleteResult } from 'typeorm';
import { CreateTaskDto } from './dto/create-task.dto';
import { Task } from './task.entity';
import { TaskStatus } from './task-status.enum';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { GetTasksFilterDto } from './dto/get-tasks-filter.dto';

@Injectable()
export class TaskRepository {
    constructor(
        @InjectRepository(Task)
        private readonly repository: Repository<Task>,
    ) {}

    createTask(createTaskDto: CreateTaskDto): Promise<Task> {
        const task = this.repository.create({
            ...createTaskDto,
            status: TaskStatus.OPEN,
        });

        return this.repository.save(task);
    }

    async findById(id: string): Promise<Task> {
         const task = await this.repository.findOneBy({ id });
        if (!task) {
            throw new NotFoundException(`Task with ID "${id}" not found`);
        }
        return task;
    }

    async deleteTask(id: string): Promise<void> {
        const result = await this.repository.delete(id);
        const affected = result.affected ?? 0;

        if (affected === 0) {
            throw new NotFoundException(`Task with ID "${id}" not found`);
        }
        console.log(`Deleted ${affected} task(s) with ID "${id}"`);
    }

    async updateTaskStatus(id: string, updateTaskStatusDto: UpdateTaskStatusDto): Promise<Task> {
        const task = await this.findById(id);
        if (!task) {
            throw new NotFoundException(`Task with ID "${id}" not found`);
        }
        task.status = updateTaskStatusDto.status;
        return this.repository.save(task);
    }

    async getTasksWithFilters(filterDto: GetTasksFilterDto): Promise<Task[]> {
        const { status, search } = filterDto;
        const query = this.repository.createQueryBuilder('task');

        if (status) {
            query.andWhere('task.status = :status', { status });
        }

        if (search) {
            query.andWhere(
                'LOWER(task.title) ILIKE LOWER(:search) OR LOWER(task.description) ILIKE LOWER(:search)',
                { search: `%${search}%` }
            );
        }

        const tasks = await query.getMany();
        return tasks;

    }

}