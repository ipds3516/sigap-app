import {
    CalendarDays,
    History,
    LayoutDashboard,
    LogOut,
    Settings,
    ShieldCheck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { AppLogo } from '@/components/AppLogo';
import { ColorThemeDropdown } from '@/components/ColorThemeDropdown';
import { StableButtonLabel } from '@/components/StableButtonLabel';
import { ThemeToggle } from '@/components/ThemeToggle';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
    useSidebar,
} from '@/components/ui/sidebar';
import { useAuthUser, useLogout } from '@/hooks/useAuth';

const NAV_ITEMS = [
    {
        title: 'Dashboard',
        to: '/dashboard',
        icon: LayoutDashboard,
    },
    {
        title: 'Jadwal Kegiatan',
        to: '/schedules',
        icon: CalendarDays,
    },
    {
        title: 'Riwayat WA',
        to: '/logs',
        icon: History,
    },
    {
        title: 'Pengaturan',
        to: '/settings',
        icon: Settings,
    },
    {
        title: 'Keamanan',
        to: '/security',
        icon: ShieldCheck,
    },
];

const PAGE_TITLES: Record<string, string> = {
    '/dashboard': 'Dashboard Hari Ini',
    '/schedules': 'Jadwal Kegiatan',
    '/logs': 'Riwayat Notifikasi WhatsApp',
    '/settings': 'Pengaturan Profil & Tampilan',
    '/security': 'Keamanan & Sesi Aktif',
};

function MobileSidebarAutoClose() {
    const { isMobile, setOpenMobile } = useSidebar();
    const { pathname, search } = useLocation();

    useEffect(() => {
        if (isMobile) {
            setOpenMobile(false);
        }
    }, [pathname, search, isMobile, setOpenMobile]);

    return null;
}

export function AppLayout() {
    const location = useLocation();
    const navigate = useNavigate();
    const { data: user } = useAuthUser();
    const logoutMutation = useLogout();
    const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

    const currentTitle =
        location.pathname === '/schedules/create'
            ? 'Tambah Jadwal Kegiatan'
            : location.pathname.endsWith('/edit')
              ? 'Edit Jadwal Kegiatan'
              : location.pathname.startsWith('/schedules/')
                ? 'Detail Jadwal Kegiatan'
                : (PAGE_TITLES[location.pathname] ?? 'SIGAP');

    const initials = (user?.name ?? 'KB')
        .split(' ')
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');

    const handleLogout = async () => {
        try {
            await logoutMutation.mutateAsync();
            toast.success('Berhasil keluar dari aplikasi.');
            void navigate('/login', { replace: true });
        } catch {
            toast.error('Gagal keluar, silakan coba lagi.');
        }
    };

    return (
        <SidebarProvider>
            <MobileSidebarAutoClose />
            <Sidebar className="border-r-0!">
                <SidebarHeader>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                size="lg"
                                className="h-14"
                                asChild
                            >
                                <NavLink to="/dashboard">
                                    <AppLogo className="size-10! shrink-0" />
                                    <div className="grid flex-1 text-left text-sm leading-tight">
                                        <span className="truncate font-semibold">
                                            SIGAP
                                        </span>
                                        <span className="truncate text-xs text-muted-foreground">
                                            BPS Kab. Mojokerto
                                        </span>
                                    </div>
                                </NavLink>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarHeader>

                <SidebarContent>
                    <SidebarGroup className="pr-0">
                        <SidebarGroupLabel>Menu Utama</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {NAV_ITEMS.map((item) => {
                                    const isActive =
                                        location.pathname === item.to ||
                                        (item.to === '/schedules' &&
                                            location.pathname.startsWith(
                                                '/schedules',
                                            ));
                                    return (
                                        <SidebarMenuItem
                                            key={item.to}
                                            className={isActive ? '' : 'pr-2'}
                                        >
                                            <SidebarMenuButton
                                                asChild
                                                isActive={isActive}
                                                tooltip={item.title}
                                                className={
                                                    isActive
                                                        ? 'sidebar-active-cutout h-auto overflow-visible! rounded-l-full rounded-r-none bg-background! px-3.5 py-2.5 font-semibold text-primary! hover:bg-background! hover:text-primary!'
                                                        : 'h-auto rounded-full! px-3.5 py-2.5 hover:bg-sidebar-accent/80! hover:text-sidebar-accent-foreground!'
                                                }
                                            >
                                                <NavLink to={item.to}>
                                                    <item.icon className="size-4" />
                                                    <span>{item.title}</span>
                                                </NavLink>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    );
                                })}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                </SidebarContent>

                <SidebarFooter>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <SidebarMenuButton
                                        size="lg"
                                        className="cursor-pointer data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                                    >
                                        <Avatar className="h-8 w-8 rounded-lg">
                                            <AvatarFallback className="rounded-lg">
                                                {initials || 'KB'}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="grid flex-1 text-left text-sm leading-tight">
                                            <span className="truncate font-semibold">
                                                {user?.name ?? 'Pengguna'}
                                            </span>
                                            <span className="truncate text-xs text-muted-foreground">
                                                {user?.title ??
                                                    'Kepala BPS Kab. Mojokerto'}
                                            </span>
                                        </div>
                                    </SidebarMenuButton>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    className="w-56 rounded-lg"
                                    side="top"
                                    align="end"
                                    sideOffset={4}
                                >
                                    <DropdownMenuLabel className="font-normal">
                                        <div className="flex flex-col space-y-1">
                                            <p className="text-sm leading-none font-medium">
                                                {user?.name}
                                            </p>
                                            <p className="text-xs leading-none text-muted-foreground">
                                                @{user?.username}
                                            </p>
                                        </div>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        onClick={() => navigate('/settings')}
                                        className="cursor-pointer"
                                    >
                                        <Settings className="mr-2 size-4" />
                                        Pengaturan
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        onClick={() => navigate('/security')}
                                        className="cursor-pointer"
                                    >
                                        <ShieldCheck className="mr-2 size-4" />
                                        Keamanan
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        variant="destructive"
                                        onClick={() =>
                                            setLogoutConfirmOpen(true)
                                        }
                                        className="cursor-pointer"
                                    >
                                        <LogOut className="mr-2 size-4" />
                                        Keluar
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarFooter>
            </Sidebar>

            <SidebarInset className="min-w-0">
                <header className="flex h-14 shrink-0 items-center gap-2 px-4">
                    <SidebarTrigger className="-ml-1 shrink-0" />
                    <h1 className="min-w-0 truncate text-sm font-semibold md:text-base">
                        {currentTitle}
                    </h1>
                    <div className="ml-auto flex shrink-0 items-center gap-1">
                        <ColorThemeDropdown />
                        <ThemeToggle />
                    </div>
                </header>
                <main className="min-w-0 flex-1 overflow-x-hidden p-4 md:p-6">
                    <Outlet />
                </main>
            </SidebarInset>

            <AlertDialog
                open={logoutConfirmOpen}
                onOpenChange={setLogoutConfirmOpen}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Keluar dari Aplikasi?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Apakah Anda yakin ingin mengakhiri sesi saat ini dan
                            keluar dari SIGAP?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() => void handleLogout()}
                            disabled={logoutMutation.isPending}
                            className="text-destructive-foreground bg-destructive hover:bg-destructive/90"
                        >
                            <StableButtonLabel
                                loading={logoutMutation.isPending}
                                idle="Keluar"
                                active="Memproses..."
                            />
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </SidebarProvider>
    );
}
