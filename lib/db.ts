// // Simple in-memory database for demo (persistent across requests in dev with global)
// // For production, replace with Prisma/PostgreSQL

// export interface Application {
//   id: number;
//   companyName: string;
//   jobTitle: string;
//   jobType: 'INTERNSHIP' | 'FULL_TIME' | 'PART_TIME';
//   status: 'APPLIED' | 'INTERVIEWING' | 'OFFER' | 'REJECTED';
//   appliedDate: string;
//   notes?: string;
//   createdAt: string;
//   updatedAt: string;
// }

// let applications: Application[] = [];
// let nextId = 1;

// export const db = {
//   getAll: () => [...applications],

//   findById: (id: number) => applications.find(a => a.id === id),

//   create: (data: Omit<Application, 'id' | 'createdAt' | 'updatedAt'>) => {
//     const now = new Date().toISOString();
//     const application: Application = {
//       ...data,
//       id: nextId++,
//       createdAt: now,
//       updatedAt: now,
//     };
//     applications.push(application);
//     return application;
//   },

//   update: (id: number, data: Partial<Omit<Application, 'id' | 'createdAt' | 'updatedAt'>>) => {
//     const index = applications.findIndex(a => a.id === id);
//     if (index === -1) return null;
    
//     const now = new Date().toISOString();
//     applications[index] = {
//       ...applications[index],
//       ...data,
//       updatedAt: now,
//     };
//     return applications[index];
//   },

//   delete: (id: number) => {
//     const index = applications.findIndex(a => a.id === id);
//     if (index === -1) return false;
//     applications.splice(index, 1);
//     return true;
//   },
// };

import { PrismaClient } from '@prisma/client';
import type { Application } from '@/src/types';

const prisma = new PrismaClient();

export const db = {
  getAll: async () => {
    return prisma.application.findMany({
      orderBy: { createdAt: 'desc' },
    });
  },

  getById: async (id: number) => {
    return prisma.application.findUnique({ where: { id } });
  },

  create: async (data: Omit<Application, 'id' | 'createdAt' | 'updatedAt'>): Promise<Application> => {
    return prisma.application.create({ data });
  },

  update: async (
    id: number,
    data: Partial<Omit<Application, 'id' | 'createdAt' | 'updatedAt'>>
  ): Promise<Application> => {
    return prisma.application.update({ where: { id }, data });
  },

  delete: async (id: number) => {
    return prisma.application.delete({ where: { id } });
  },
};
