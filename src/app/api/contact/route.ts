
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters.")
    .max(100, "Name cannot exceed 100 characters."),

  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(150, "Email cannot exceed 150 characters."),

  comment: z
    .string()
    .trim()
    .min(10, "Comment must contain at least 10 characters.")
    .max(2000, "Comment cannot exceed 2000 characters."),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = contactSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check your submitted information.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, email, comment } = validation.data;

    const contactMessage = await prisma.contactMessage.create({
      data: {
        name,
        email,
        comment,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Your message has been submitted successfully.",
        contactMessage,
      },
      { status: 201 }
    );
  
} catch (error) {
    console.error("Contact form API error:", error);

    if (error instanceof Error) {
      console.error("Error message:", error.message);
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to submit your message. Please try again.",
      },
      { status: 500 }
    );
  }

}
