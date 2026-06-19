import Fastify from 'fastify';
import cors from '@fastify/cors';
import { prisma } from './lib/prisma';
import { applicationSchema, updateSchema } from './lib/validation';
import { z } from 'zod';

const fastify = Fastify({ logger: true });

// Register CORS
fastify.register(cors, {
  origin: true,
});

// GET /applications
fastify.get('/applications', async (request, reply) => {
  try {
    const { status, search } = request.query as { status?: string; search?: string };
    const whereClause: any = {};

    if (status) whereClause.status = status;
    if (search) {
      whereClause.OR = [
        { companyName: { contains: search, mode: 'insensitive' } },
        { jobTitle: { contains: search, mode: 'insensitive' } },
      ];
    }

    const applications = await prisma.application.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
    });

    return reply.send(applications);
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: 'Failed to fetch applications' });
  }
});

// GET /applications/:id
fastify.get('/applications/:id', async (request, reply) => {
  try {
    const { id } = request.params as { id: string };
    const parsedId = parseInt(id);
    if (isNaN(parsedId)) return reply.status(400).send({ error: 'Invalid ID' });

    const application = await prisma.application.findUnique({ where: { id: parsedId } });
    if (!application) return reply.status(404).send({ error: 'Application not found' });

    return reply.send(application);
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: 'Failed to fetch application' });
  }
});

// POST /applications
fastify.post('/applications', async (request, reply) => {
  try {
    const validated = applicationSchema.parse(request.body);
    const application = await prisma.application.create({ data: validated });
    return reply.status(201).send(application);
  } catch (error) {
    fastify.log.error(error);
    if (error instanceof z.ZodError) {
      return reply.status(400).send({ error: error.errors });
    }
    return reply.status(500).send({ error: 'Failed to create application' });
  }
});

// PATCH /applications/:id
fastify.patch('/applications/:id', async (request, reply) => {
  try {
    const { id } = request.params as { id: string };
    const parsedId = parseInt(id);
    if (isNaN(parsedId)) return reply.status(400).send({ error: 'Invalid ID' });

    const validated = updateSchema.parse(request.body);
    const application = await prisma.application.update({
      where: { id: parsedId },
      data: validated,
    });
    return reply.send(application);
  } catch (error) {
    fastify.log.error(error);
    if (error instanceof z.ZodError) return reply.status(400).send({ error: error.errors });
    return reply.status(500).send({ error: 'Failed to update application' });
  }
});

// DELETE /applications/:id
fastify.delete('/applications/:id', async (request, reply) => {
  try {
    const { id } = request.params as { id: string };
    const parsedId = parseInt(id);
    if (isNaN(parsedId)) return reply.status(400).send({ error: 'Invalid ID' });

    await prisma.application.delete({ where: { id: parsedId } });
    return reply.send({ message: 'Application deleted successfully' });
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ error: 'Failed to delete application' });
  }
});

const start = async () => {
  try {
    await fastify.listen({ port: parseInt(process.env.PORT || '5000'), host: process.env.HOST || '0.0.0.0' });
    console.log(`Server running on http://${process.env.HOST || '0.0.0.0'}:${process.env.PORT || '5000'}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
