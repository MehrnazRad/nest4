import { Controller, Get, Render } from "@nestjs/common";

@Controller() // این یعنی روت اصلی '/'
export class MainController {
  @Get()
  @Render("login") // فایل login.hbs باید داخل views باشه
  root() {
    return {
      title: "ورود به سامانه",
      viewName: "login",
    };
  }
}