// import { NextRequest, NextResponse } from 'next/server';
// import { db } from '@/lib/db';
// import { z } from 'zod';

// // Schema for validation
// const applicationSchema = z.object({
//   companyName: z.string().min(2, 'Company name must be at least 2 characters'),
//   jobTitle: z.string().min(1, 'Job title is required'),
//   jobType: z.enum(['INTERNSHIP', 'FULL_TIME', 'PART_TIME']),
//   status: z.enum(['APPLIED', 'INTERVIEWING', 'OFFER', 'REJECTED']),
//   appliedDate: z.string().transform((str) => new Date(str)),
//   notes: z.string().optional(),
// });

// export async function GET(request: NextRequest) {
//   try {
//     const { searchParams } = new URL(request.url);
//     const status = searchParams.get('status');
//     const search = searchParams.get('search');

//     let whereClause: any = {};

//     if (status) {
//       whereClause.status = status;
//     }

//     if (search) {
//       whereClause.OR = [
//         { companyName: { contains: search, mode: 'insensitive' } },
//         { jobTitle: { contains: search, mode: 'insensitive' } },
//       ];
//     }

//     let applications = db.getAll();

//     if (status) {
//       applications = applications.filter(a => a.status === status);
//     }

//     if (search) {
//       const term = search.toLowerCase();
//       applications = applications.filter(a => 
//         a.companyName.toLowerCase().includes(term) || 
//         a.jobTitle.toLowerCase().includes(term)
//       );
//     }

//     applications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

//     return NextResponse.json(applications);
//   } catch (error) {
//     console.error('Error fetching applications:', error);
//     return NextResponse.json({ error: 'Failed to fetch applications' }, { status: 500 });
//   }
// }

// export async function POST(request: NextRequest) {
//   try {
//     const body = await request.json();
//     const validatedData = applicationSchema.parse(body);

//     const application = db.create({
//       companyName: validatedData.companyName,
//       jobTitle: validatedData.jobTitle,
//       jobType: validatedData.jobType,
//       status: validatedData.status,
//       appliedDate: validatedData.appliedDate.toISOString(),
//       notes: validatedData.notes,
//     });

//     return NextResponse.json(application, { status: 201 });
//   } catch (error) {
//     console.error('Error creating application:', error);
//     if (error instanceof z.ZodError) {
//       return NextResponse.json({ error: error.errors }, { status: 400 });
//     }
//     return NextResponse.json({ error: 'Failed to create application' }, { status: 500 });
//   }
// }




import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { z } from 'zod';
import type { Application } from '@/src/types';

const applicationSchema = z.object({
  companyName: z.string().min(2),
  jobTitle: z.string().min(1),
  jobType: z.enum(['INTERNSHIP', 'FULL_TIME', 'PART_TIME']),
  status: z.enum(['APPLIED', 'INTERVIEWING', 'OFFER', 'REJECTED']),
  appliedDate: z.string().transform((str) => new Date(str)),
  notes: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    let applications = await db.getAll();

    if (status) {
      applications = applications.filter((a: Application) => a.status === status);
    }

    if (search) {
      const term = search.toLowerCase();
      applications = applications.filter((a: Application) =>
        a.companyName.toLowerCase().includes(term) ||
        a.jobTitle.toLowerCase().includes(term)
      );
    }

    return NextResponse.json(applications);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch applications' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = applicationSchema.parse(body);

    const application = await db.create({
      companyName: validated.companyName,
      jobTitle: validated.jobTitle,
      jobType: validated.jobType,
      status: validated.status,
      appliedDate: validated.appliedDate,
      notes: validated.notes,
    });

    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to create application' }, { status: 500 });
  }
}
