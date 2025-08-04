import { Body, Controller, Post, Res } from "@nestjs/common";
import { Response } from "express";
import { UserService } from "./user.service";
import { LoginDto } from "src/Modules/DTOs/login.dto";
import { refreshTokenDto} from "src/Modules/DTOs/refreshToken.dto"; // ✅ ایمپورت درست

@Controller("user")
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post("login")
  async login(@Body() body: LoginDto) {
    const { password, username } = body;
    return await this.userService.login({ password, username });
  }

  @Post("refreshToken")
  async refreshToken(@Body() body: refreshTokenDto) {
    const { token } = body;
    return this.userService.refreshToken({ token });
  }
}