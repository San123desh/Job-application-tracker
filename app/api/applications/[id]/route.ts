// import { NextRequest, NextResponse } from 'next/server';
// import { db } from '@/lib/db';
// import { z } from 'zod';

// const updateSchema = z.object({
//   companyName: z.string().min(2).optional(),
//   jobTitle: z.string().min(1).optional(),
//   jobType: z.enum(['INTERNSHIP', 'FULL_TIME', 'PART_TIME']).optional(),
//   status: z.enum(['APPLIED', 'INTERVIEWING', 'OFFER', 'REJECTED']).optional(),
//   appliedDate: z.string().transform((str) => new Date(str)).optional(),
//   notes: z.string().optional(),
// });

// export async function GET(
//   request: NextRequest,
//   { params }: { params: { id: string } }
// ) {
//   try {
//     const id = parseInt(params.id);
//     const application = db.findById(id);

//     if (!application) {
//       return NextResponse.json({ error: 'Application not found' }, { status: 404 });
//     }

//     return NextResponse.json(application);
//   } catch (error) {
//     return NextResponse.json({ error: 'Failed to fetch application' }, { status: 500 });
//   }
// }

// export async function PATCH(
//   request: NextRequest,
//   { params }: { params: { id: string } }
// ) {
//   try {
//     const id = parseInt(params.id);
//     const body = await request.json();
//     const validatedData = updateSchema.parse(body);

//     // Transform date if present
//     const updateData: any = { ...validatedData };
//     if (validatedData.appliedDate) {
//       updateData.appliedDate = validatedData.appliedDate.toISOString();
//     }

//     const application = db.update(id, updateData);

//     if (!application) {
//       return NextResponse.json({ error: 'Application not found' }, { status: 404 });
//     }

//     return NextResponse.json(application);
//   } catch (error) {
//     console.error(error);
//     if (error instanceof z.ZodError) {
//       return NextResponse.json({ error: error.errors }, { status: 400 });
//     }
//     return NextResponse.json({ error: 'Failed to update application' }, { status: 500 });
//   }
// }

// export async function DELETE(
//   request: NextRequest,
//   { params }: { params: { id: string } }
// ) {
//   try {
//     const id = parseInt(params.id);
//     const deleted = db.delete(id);

//     if (!deleted) {
//       return NextResponse.json({ error: 'Application not found' }, { status: 404 });
//     }

//     return NextResponse.json({ message: 'Application deleted' });
//   } catch (error) {
//     return NextResponse.json({ error: 'Failed to delete application' }, { status: 500 });
//   }
// }



import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { z } from 'zod';

const updateSchema = z.object({
  companyName: z.string().min(2).optional(),
  jobTitle: z.string().min(1).optional(),
  jobType: z.enum(['INTERNSHIP', 'FULL_TIME', 'PART_TIME']).optional(),
  status: z.enum(['APPLIED', 'INTERVIEWING', 'OFFER', 'REJECTED']).optional(),
  appliedDate: z.string().transform((str) => new Date(str)).optional(),
  notes: z.string().optional(),
});

// ✅ GET by ID
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const application = await db.getById(Number(id));

  if (!application) {
    return NextResponse.json({ error: 'Application not found' }, { status: 404 });
  }

  return NextResponse.json(application);
}

// ✅ PATCH update by ID
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const validated = updateSchema.parse(body);

    const updated = await db.update(Number(id), validated);

    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to update application' }, { status: 500 });
  }
}

// ✅ DELETE by ID
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  await db.delete(Number(id));
  return NextResponse.json({ message: 'Deleted successfully' });
}
