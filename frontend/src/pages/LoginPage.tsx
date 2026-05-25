import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Sparkles, Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

export function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const { login, register: registerUser } = useAuth();
  const navigate = useNavigate();

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const registerForm = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onLoginSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      await login(data.email, data.password);
      toast.success("Welcome back!");
      navigate("/");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Invalid credentials");
    } finally {
      setIsLoading(false);
    }
  };

  const onRegisterSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    try {
      await registerUser(data.name, data.email, data.password);
      toast.success("Account created successfully!");
      navigate("/");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Registration failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-violet-950 via-slate-950 to-indigo-950" />

      {/* Animated orbs */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-violet-500/20 rounded-full blur-[100px] animate-pulse" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-indigo-500/20 rounded-full blur-[100px] animate-pulse delay-1000" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[120px]" />

      {/* Grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: "64px 64px",
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md animate-fade-in">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-10">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-2xl shadow-violet-500/30">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">AdminHub</h1>
              <p className="text-sm text-white/50">Product Dashboard</p>
            </div>
          </div>

          {/* Welcome text */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">
              {isRegister ? "Create account" : "Welcome back"}
            </h2>
            <p className="text-white/50 text-sm">
              {isRegister ? "Sign up to get started" : "Sign in to your account to continue"}
            </p>
          </div>

          {/* Login/Register Card */}
          <Card className="border-white/10 bg-white/5 backdrop-blur-2xl shadow-2xl">
            <CardContent className="p-6">
              {isRegister ? (
                <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-5">
                  <div className="space-y-2">
                    <Label className="text-white/70 text-sm">Full Name</Label>
                    <Input
                      {...registerForm.register("name")}
                      placeholder="John Doe"
                      className="h-11 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus-visible:ring-violet-500/50 focus-visible:border-violet-500/50"
                    />
                    {registerForm.formState.errors.name && (
                      <p className="text-xs text-red-400 mt-1">{registerForm.formState.errors.name.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white/70 text-sm">Email</Label>
                    <Input
                      {...registerForm.register("email")}
                      placeholder="you@example.com"
                      className="h-11 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus-visible:ring-violet-500/50 focus-visible:border-violet-500/50"
                    />
                    {registerForm.formState.errors.email && (
                      <p className="text-xs text-red-400 mt-1">{registerForm.formState.errors.email.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white/70 text-sm">Password</Label>
                    <div className="relative">
                      <Input
                        {...registerForm.register("password")}
                        type={showPassword ? "text" : "password"}
                        placeholder="Min. 6 characters"
                        className="h-11 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus-visible:ring-violet-500/50 focus-visible:border-violet-500/50 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {registerForm.formState.errors.password && (
                      <p className="text-xs text-red-400 mt-1">{registerForm.formState.errors.password.message}</p>
                    )}
                  </div>
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-11 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-medium shadow-lg shadow-violet-500/25 transition-all duration-300 hover:shadow-xl hover:shadow-violet-500/30 hover:-translate-y-0.5"
                  >
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        Create Account
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </form>
              ) : (
                <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-5">
                  <div className="space-y-2">
                    <Label className="text-white/70 text-sm">Email</Label>
                    <Input
                      {...loginForm.register("email")}
                      placeholder="admin@example.com"
                      className="h-11 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus-visible:ring-violet-500/50 focus-visible:border-violet-500/50"
                    />
                    {loginForm.formState.errors.email && (
                      <p className="text-xs text-red-400 mt-1">{loginForm.formState.errors.email.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white/70 text-sm">Password</Label>
                    <div className="relative">
                      <Input
                        {...loginForm.register("password")}
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        className="h-11 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus-visible:ring-violet-500/50 focus-visible:border-violet-500/50 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {loginForm.formState.errors.password && (
                      <p className="text-xs text-red-400 mt-1">{loginForm.formState.errors.password.message}</p>
                    )}
                  </div>
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-11 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-medium shadow-lg shadow-violet-500/25 transition-all duration-300 hover:shadow-xl hover:shadow-violet-500/30 hover:-translate-y-0.5"
                  >
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        Sign in
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </form>
              )}

              <div className="mt-6 pt-4 border-t border-white/10">
                <p className="text-center text-sm text-white/50">
                  {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegister(!isRegister);
                      loginForm.reset();
                      registerForm.reset();
                    }}
                    className="text-violet-400 hover:text-violet-300 font-medium transition-colors"
                  >
                    {isRegister ? "Sign in" : "Sign up"}
                  </button>
                </p>
                {!isRegister && (
                  <p className="text-center text-xs text-white/30 mt-2">
                    Demo: admin@example.com / password123
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <p className="text-center text-xs text-white/20 mt-8">
            &copy; 2024 AdminHub. All rights reserved.
          </p>
        </div>
      </div>

      {/* Right decorative panel (desktop only) */}
      <div className="hidden lg:flex flex-1 items-center justify-center relative">
        <div className="absolute inset-0 bg-gradient-to-l from-transparent via-violet-950/50 to-violet-950/80" />
        <div className="relative z-10 text-center max-w-lg px-8">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-2xl shadow-violet-500/30 flex items-center justify-center mx-auto mb-8">
            <Sparkles className="h-10 w-10 text-white" />
          </div>
          <h3 className="text-3xl font-bold text-white mb-4 tracking-tight">
            Manage your products with ease
          </h3>
          <p className="text-white/50 leading-relaxed">
            A modern admin dashboard to manage your e-commerce products, track inventory, and grow your business.
          </p>
        </div>
      </div>
    </div>
  );
}
