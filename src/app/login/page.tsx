"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Wallet, Mail, Lock, Loader2, Home } from 'lucide-react';
import { useRoleStore } from '@/components/layout/header';
import { useToast } from "@/hooks/use-toast";

const GoogleIcon = () => (
    <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
        <path d="M1 1h22v22H1z" fill="none" />
    </svg>
)

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { role, isLoggedIn, setRole, connectWallet } = useRoleStore();
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isLoggedIn) {
      router.push('/dashboard');
    }
  }, [isLoggedIn, router]);

  const handleAdminEmailLogin = () => {
    setIsLoading(true);
    if (adminEmail === 'admin@medledger.io' && adminPassword === 'password') {
      setRole('admin', true);
      toast({ title: "Admin Login Successful", description: "Welcome back, Admin!" });
      router.push('/dashboard');
    } else {
      toast({ variant: 'destructive', title: "Login Failed", description: "Invalid email or password." });
    }
    setIsLoading(false);
  };
  
  const handleAdminWalletLogin = async () => {
    setIsLoading(true);
    const errorMessage = await connectWallet(true); // true for admin check
    if (errorMessage) {
        toast({ variant: 'destructive', title: "Access Denied", description: errorMessage });
    } else {
        const state = useRoleStore.getState();
        if(state.role === 'admin' && state.isLoggedIn) {
            toast({ title: "Admin Wallet Connected", description: "Welcome back, Admin!" });
            router.push('/dashboard');
        }
    }
    setIsLoading(false);
  }

  const handleUserGoogleLogin = () => {
    setIsLoading(true);
    // This is a placeholder for actual Google Sign-In
    setRole('user', true);
    toast({ title: "Login Successful", description: "Redirecting to dashboard..." });
    router.push('/dashboard');
    setIsLoading(false);
  };
  
  const handleUserWalletLogin = async () => {
      setIsLoading(true);
      const errorMessage = await connectWallet(false); // false for user check
      if (errorMessage) {
        toast({ variant: 'destructive', title: "Connection Failed", description: errorMessage });
      } else {
        setRole('user', true);
        toast({ title: "Wallet Connected", description: "Redirecting to dashboard..." });
        router.push('/dashboard');
      }
      setIsLoading(false);
  }

  return (
    <div className="relative flex items-center justify-center min-h-screen bg-grid-white/[0.07] p-4">
      <div className="absolute top-4 left-4">
        <Link href="/">
          <Button variant="outline">
            <Home className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </Link>
      </div>

      <Tabs defaultValue="user" className="w-full max-w-md">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="user">User Login</TabsTrigger>
          <TabsTrigger value="admin">Admin Login</TabsTrigger>
        </TabsList>

        {/* User Login Tab */}
        <TabsContent value="user">
          <Card>
            <CardHeader className="text-center">
              <CardTitle>Welcome User</CardTitle>
              <CardDescription>
                Sign in to verify records and manage your profile.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button variant="outline" className="w-full" onClick={handleUserGoogleLogin} disabled={isLoading}>
                  {isLoading ? <Loader2 className="mr-2 animate-spin"/> : <GoogleIcon />}
                  Sign in with Google
              </Button>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">
                    Or continue with
                  </span>
                </div>
              </div>
              <Button variant="secondary" className="w-full" onClick={handleUserWalletLogin} disabled={isLoading}>
                  {isLoading ? <Loader2 className="mr-2 animate-spin"/> : <Wallet className="mr-2 h-4 w-4" />}
                  Connect Wallet
              </Button>
            </CardContent>
            <CardFooter>
                <p className="px-8 text-center text-sm text-muted-foreground">
                    By continuing, you agree to our Terms of Service and Privacy Policy.
                </p>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Admin Login Tab */}
        <TabsContent value="admin">
          <Card>
            <CardHeader className="text-center">
              <CardTitle>Admin Access</CardTitle>
              <CardDescription>
                Enter the management portal.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/>
                    <Input 
                      id="email" 
                      type="email" 
                      placeholder="admin@medledger.io" 
                      className="pl-10"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      disabled={isLoading}
                    />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/>
                    <Input 
                      id="password" 
                      type="password" 
                      placeholder="••••••••" 
                      className="pl-10"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      disabled={isLoading}
                    />
                </div>
              </div>
              <Button className="w-full" onClick={handleAdminEmailLogin} disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 animate-spin"/>}
                Sign In with Email
              </Button>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">
                    Or connect as admin
                  </span>
                </div>
              </div>
              <Button variant="secondary" className="w-full" onClick={handleAdminWalletLogin} disabled={isLoading}>
                  {isLoading ? <Loader2 className="mr-2 animate-spin"/> : <Wallet className="mr-2 h-4 w-4" />}
                  Connect Admin Wallet
              </Button>
            </CardContent>
             <CardFooter>
                <p className="text-center text-sm text-muted-foreground">
                    Use of the admin portal is restricted and monitored.
                </p>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
