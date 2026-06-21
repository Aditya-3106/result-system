import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma, UserRole } from "@school-result/db";
import type {
  RegisterRequest,
  LoginRequest,
  AuthResponse,
  UserProfile,
  CreateTeacherRequest,
} from "@school-result/types";
import { config } from "../../config";
import {
  AuthenticationError,
  ValidationError,
  NotFoundError,
} from "../../errors";

export class AuthService {
  /**
   * Register a new school with its admin user.
   * Creates both the School and the SCHOOL_ADMIN user in a transaction.
   */
  async register(data: RegisterRequest): Promise<AuthResponse> {
    // Check for existing email
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existingUser) {
      throw new ValidationError("Email is already registered");
    }

    // Check for existing school code
    const existingSchool = await prisma.school.findUnique({
      where: { code: data.schoolCode.toLowerCase() },
    });
    if (existingSchool) {
      throw new ValidationError("School code is already in use");
    }

    const passwordHash = await bcrypt.hash(
      data.password,
      config.BCRYPT_SALT_ROUNDS
    );

    const result = await prisma.$transaction(async (tx) => {
      const school = await tx.school.create({
        data: {
          name: data.schoolName,
          code: data.schoolCode.toLowerCase(),
          address: data.schoolAddress ?? null,
        },
      });

      const user = await tx.user.create({
        data: {
          schoolId: school.id,
          name: data.userName,
          email: data.email,
          passwordHash,
          role: UserRole.SCHOOL_ADMIN,
        },
      });

      return { school, user };
    });

    const token = this.generateToken(
      result.user.id,
      result.school.id,
      result.user.role
    );

    return {
      token,
      user: this.toUserProfile(result.user, result.school),
    };
  }

  /**
   * Authenticate a user and return JWT token.
   */
  async login(data: LoginRequest): Promise<AuthResponse> {
    const user = await prisma.user.findUnique({
      where: { email: data.email },
      include: { school: true },
    });

    if (!user || !user.isActive) {
      throw new AuthenticationError("Invalid email or password");
    }

    const isPasswordValid = await bcrypt.compare(
      data.password,
      user.passwordHash
    );
    if (!isPasswordValid) {
      throw new AuthenticationError("Invalid email or password");
    }

    const token = this.generateToken(user.id, user.schoolId, user.role);

    return {
      token,
      user: this.toUserProfile(user, user.school),
    };
  }

  /**
   * Get the current user's profile.
   */
  async getProfile(userId: string): Promise<UserProfile> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { school: true },
    });

    if (!user) {
      throw new NotFoundError("User", userId);
    }

    return this.toUserProfile(user, user.school);
  }

  /**
   * Create a teacher account under the admin's school.
   */
  async createTeacher(
    schoolId: string,
    data: CreateTeacherRequest
  ): Promise<UserProfile> {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existingUser) {
      throw new ValidationError("Email is already registered");
    }

    const passwordHash = await bcrypt.hash(
      data.password,
      config.BCRYPT_SALT_ROUNDS
    );

    const user = await prisma.user.create({
      data: {
        schoolId,
        name: data.name,
        email: data.email,
        passwordHash,
        role: UserRole.TEACHER,
      },
      include: { school: true },
    });

    return this.toUserProfile(user, user.school);
  }

  private generateToken(
    userId: string,
    schoolId: string,
    role: UserRole
  ): string {
    return jwt.sign({ userId, schoolId, role }, config.JWT_SECRET, {
      expiresIn: config.JWT_EXPIRES_IN as any,
    });
  }

  private toUserProfile(
    user: { id: string; schoolId: string; name: string; email: string; role: UserRole },
    school: { id: string; name: string; code: string }
  ): UserProfile {
    return {
      id: user.id,
      schoolId: user.schoolId,
      name: user.name,
      email: user.email,
      role: user.role,
      school: {
        id: school.id,
        name: school.name,
        code: school.code,
      },
    };
  }
}

export const authService = new AuthService();
