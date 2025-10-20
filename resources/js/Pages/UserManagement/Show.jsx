import { Head, Link } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { ArrowLeft, Shield } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

export default function Show({ auth, user }) {
    const { theme } = useTheme();

    return (
        <Layout user={auth?.user}>
            <Head title={`User - ${user.username}`} />

            <div className={`min-h-screen transition-colors duration-200 ${
                theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50/50'
            }`}>
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
                    <div className="flex items-center gap-3">
                        <Link href={route('user-management.index')}>
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Users
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">User Details</h1>
                            <p className="text-muted-foreground">View user information</p>
                        </div>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3">
                                <span>{user.user_firstname} {user.user_lastname}</span>
                                <Badge variant={user.status === 'available' || user.status === 0 ? 'default' : 'destructive'}>
                                    {user.status === 'available' || user.status === 0 ? 'Active' : 'Inactive'}
                                </Badge>
                            </CardTitle>
                            <CardDescription>USER{String(user.id).padStart(3, '0')}</CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <div className="text-xs text-muted-foreground">Username</div>
                                <div className="font-medium">{user.username}</div>
                            </div>
                            <div>
                                <div className="text-xs text-muted-foreground">Email</div>
                                <div className="font-medium">{user.emailadd}</div>
                            </div>
                            <div>
                                <div className="text-xs text-muted-foreground">Company</div>
                                <div className="font-medium">{user.company?.clientname || '—'}</div>
                            </div>
                            <div>
                                <div className="text-xs text-muted-foreground">Level</div>
                                <div className="font-medium">{user.userLevel?.levelname || '—'}</div>
                            </div>
                            <div>
                                <div className="text-xs text-muted-foreground">Group</div>
                                <div className="font-medium">{user.userGroup?.groupname || '—'}</div>
                            </div>
                            <div>
                                <div className="text-xs text-muted-foreground">Created</div>
                                <div className="font-medium">{new Date(user.datecreated).toLocaleString()}</div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Shield className="h-4 w-4" /> Roles</CardTitle>
                            <CardDescription>Assigned roles for this user</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {user.roles?.length ? (
                                <div className="flex flex-wrap gap-2">
                                    {user.roles.map(role => (
                                        <Badge key={role.id} variant="secondary">{role.rolename}</Badge>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-sm text-muted-foreground">No roles assigned</div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </Layout>
    );
}


