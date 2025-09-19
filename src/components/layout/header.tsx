"use client";

import * as React from "react";
import Link from "next/link";
import { create } from 'zustand';
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { ShieldCheck, User } from "lucide-react";

// In a real app, this would come from a secure backend
const ADMIN_WALLET_ADDRESS = "0x1fecffb1b8e5099bbcc9364deafac988204c0f5a"; 

type UserRole = "admin" | "user";

interface RoleState {
  walletAddress: string | null;
  role: UserRole;
  setWalletAddress: (address: string | null) => void;
  setRole: (role: UserRole) => void;
  connectWallet: () => Promise<void>;
  checkAdminStatus: (address: string) => void;
}

export const useRoleStore = create<RoleState>((set) => ({
    walletAddress: null,
    role: "user",
    setWalletAddress: (address) => set({ walletAddress: address }),
    setRole: (role) => set({ role }),
    checkAdminStatus: (address) => {
        if (address.toLowerCase() === ADMIN_WALLET_ADDRESS) {
            set({ role: "admin" });
        } else {
            set({ role: "user" });
        }
    },
    connectWallet: async () => {
        if (window.ethereum) {
            try {
                const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
                const address = accounts[0];
                set({ walletAddress: address });
                if (address.toLowerCase() === ADMIN_WALLET_ADDRESS) {
                    set({ role: "admin" });
                } else {
                    set({ role: "user" });
                }
            } catch (error) {
                console.error("Error connecting to MetaMask", error);
                alert("Failed to connect wallet.");
            }
        } else {
            alert("MetaMask is not installed. Please install it to use this feature.");
        }
    }
}));


const Header = () => {
  const [scrolled, setScrolled] = React.useState(false);
  const { walletAddress, connectWallet, setWalletAddress, role, checkAdminStatus } = useRoleStore();


  React.useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);

    const checkWallet = async () => {
      if (window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          if (accounts.length > 0) {
            const address = accounts[0];
            setWalletAddress(address);
            checkAdminStatus(address);
          }
        } catch (error) {
          console.error("Error checking for existing wallet connection", error);
        }
      }
    };
    checkWallet();

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length > 0) {
        const address = accounts[0];
        setWalletAddress(address);
        checkAdminStatus(address);
      } else {
        setWalletAddress(null);
        useRoleStore.getState().setRole("user"); // Reset to user on disconnect
      }
    };

    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
    }

    return () => {
        window.removeEventListener("scroll", handleScroll);
        if (window.ethereum) {
            window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        }
    }
  }, [setWalletAddress, checkAdminStatus]);

  const navItems = [
    { name: "Features", href: "#features" },
    { name: "Demo", href: "#demo" },
    { name: "Admin", href: "/admin", adminOnly: true },
    { name: "Mission", href: "#spiritual" },
    { name: "Contact", href: "#contact" },
  ];

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        "bg-background/80 backdrop-blur-sm",
        scrolled ? "shadow-md border-b border-white/5" : ""
      )}
    >
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <Logo className="h-8 w-8 text-primary" />
          <span className="font-bold text-lg">MedLedger</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {navItems.map((item) => {
            if (item.adminOnly && role !== 'admin') {
              return null;
            }
            return (
              <Link
                key={item.name}
                href={item.href}
                className="text-muted-foreground transition-colors hover:text-primary"
              >
                {item.name}
              </Link>
            )
           })}
        </nav>
        <div className="flex items-center gap-4">
           <Link href="/dashboard">
            <Button>
              <ShieldCheck className="mr-2 h-4 w-4" />
              Dashboard
            </Button>
          </Link>
          {walletAddress ? (
             <div className="flex items-center gap-2 text-sm text-muted-foreground bg-card px-3 py-1.5 rounded-md border">
                <User className="h-4 w-4 text-primary" />
                <span>{`${walletAddress.substring(0, 6)}...${walletAddress.substring(walletAddress.length - 4)}`}</span>
             </div>
          ) : (
            <Button variant="outline" onClick={connectWallet}>Connect Wallet</Button>
          )}
        </div>
      </div>
    </header>
  );
};

declare global {
  interface Window {
    ethereum?: any;
  }
}

export default Header;
