
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

// Signup validation
const signupSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must contain at least 2 characters")
    .max(100, "Full name is too long"),

  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(255)
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .max(72, "Password is too long"),

  mobile: z
    .string()
    .trim()
    .regex(/^\d{7,15}$/, "Please enter a valid mobile number"),
});

export async function POST(request: NextRequest) {
  try {
    // Read request body
    const body = await request.json();

    // Validate submitted information
    const validation = signupSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { fullName, email, password, mobile } = validation.data;

    // Check whether email already exists
    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "An account with this email already exists",
        },
        { status: 409 }
      );
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create new user
    const user = await prisma.user.create({
      data: {
        fullName,
        email,
        passwordHash,
        mobile: BigInt(mobile),
        role: "CUSTOMER",
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        mobile: true,
        role: true,
        profileImage: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Return successful response
    return NextResponse.json(
      {
        success: true,
        message: "Account created successfully",
        user: {
          ...user,
          mobile: user.mobile?.toString() ?? null,
        },
      },
      { status: 201 }
    );

  } catch (error) {
    // Handle duplicate email or mobile constraint errors
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "This email or mobile number is already registered",
        },
        { status: 409 }
      );
    }

    console.error("Signup API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong while creating your account",
      },
      { status: 500 }
    );
  }
}
