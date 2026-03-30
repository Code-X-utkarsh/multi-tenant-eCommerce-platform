import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';

import { User, UserDocument } from '../../schemas/user.schema';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly jwtService: JwtService,
  ) {}

  async signup(signupDto: SignupDto) {
    const { email, password, name } = signupDto;

    const existingUser = await this.userModel.findOne({ email }).exec();
    if (existingUser) {
      throw new ConflictException('Email is already registered');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    // Generate a unique store_id for the new user, e.g., store_xyz123
    const store_id = `store_${Math.random().toString(36).substring(2, 9)}`;

    const newUser = await this.userModel.create({
      email,
      name,
      password: hashedPassword,
      store_id,
    });

    const payload = { email: newUser.email, sub: newUser._id.toString(), storeId: store_id };
    const access_token = this.jwtService.sign(payload);

    return {
      message: 'Signup successful',
      user: {
        id: newUser._id,
        email: newUser.email,
        name: newUser.name,
        store_id: newUser.store_id,
      },
      access_token,
    };
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;
    
    const user = await this.userModel.findOne({ email }).exec();
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { email: user.email, sub: user._id.toString(), storeId: user.store_id };
    const access_token = this.jwtService.sign(payload);

    return {
      message: 'Login successful',
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        store_id: user.store_id,
      },
      access_token,
    };
  }
}
