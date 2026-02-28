'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    FileText,
    MessageSquare,
    Building2,
    ChevronRight
} from 'lucide-react';

const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/complaints', label: 'Complaints', icon: FileText },
    { href: '/chat', label: 'AI Assistant', icon: MessageSquare },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="fixed top-0 left-0 h-full w-64 bg-[#1B3A6B] flex flex-col z-40 shadow-xl">
            {/* Logo */}
            <div className="px-6 py-5 border-b border-blue-800">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-sky-400 rounded-lg flex items-center justify-center">
                        <Building2 size={20} className="text-white" />
                    </div>
                    <div>
                        <p className="text-white font-bold text-base leading-tight">ApnaSamadhan</p>
                        <p className="text-blue-300 text-xs">Admin Portal</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                <p className="text-blue-400 text-xs font-semibold uppercase tracking-wider px-3 pb-2">Main Menu</p>
                {navItems.map(({ href, label, icon: Icon }) => {
                    const active = pathname === href || pathname.startsWith(href + '/');
                    return (
                        <Link
                            key={href}
                            href={href}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group ${active
                                    ? 'bg-sky-500 text-white shadow-md'
                                    : 'text-blue-200 hover:bg-blue-800 hover:text-white'
                                }`}
                        >
                            <Icon size={18} className={active ? 'text-white' : 'text-blue-300 group-hover:text-white'} />
                            <span className="flex-1">{label}</span>
                            {active && <ChevronRight size={14} className="text-sky-200" />}
                        </Link>
                    );
                })}
            </nav>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-blue-800">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-700 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        AD
                    </div>
                    <div>
                        <p className="text-white text-sm font-medium">Admin</p>
                        <p className="text-blue-400 text-xs">admin@apnashehar.gov.in</p>
                    </div>
                </div>
            </div>
        </aside>
    );
}
