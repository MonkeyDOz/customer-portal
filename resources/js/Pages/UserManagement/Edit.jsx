import { Head, Link, useForm } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Save } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

export default function Edit({ auth, user, companies = [], userLevels = [], userGroups = [] }) {
    const { theme } = useTheme();
    const { data, setData, put, processing, errors } = useForm({
        user_firstname: user.user_firstname || '',
        user_lastname: user.user_lastname || '',
        username: user.username || '',
        emailadd: user.emailadd || '',
        password: '',
        user_levelid: user.user_levelid?.toString() || '',
        user_groupid: user.user_groupid?.toString() || '',
        companyid: user.companyid?.toString() || '',
        status: (user.status === 0 || user.status === 'available') ? 'available' : 'unavailable',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(route('users.update', user.id));
    };

    return (
        <Layout user={auth?.user}>
            <Head title={`Edit User - ${user.username}`} />

            <div className={`min-h-screen transition-colors duration-200 ${
                theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50/50'
            }`}>
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="mb-6">
                        <div className="flex items-center gap-3">
                            <Link href={route('user-management.index')}>
                                <Button variant="outline" size="sm" className={`${theme === 'dark' ? 'border-slate-600 text-slate-200' : ''}`}>
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                    Back to Users
                                </Button>
                            </Link>
                            <div>
                                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Edit User</h1>
                                <p className="text-muted-foreground">Update user information</p>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Account Information</CardTitle>
                                <CardDescription>Update basic user details</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="user_firstname">First Name</Label>
                                        <Input id="user_firstname" value={data.user_firstname} onChange={(e) => setData('user_firstname', e.target.value)} className={errors.user_firstname ? 'border-red-500' : ''} />
                                        {errors.user_firstname && <p className="text-sm text-red-500 mt-1">{errors.user_firstname}</p>}
                                    </div>
                                    <div>
                                        <Label htmlFor="user_lastname">Last Name</Label>
                                        <Input id="user_lastname" value={data.user_lastname} onChange={(e) => setData('user_lastname', e.target.value)} className={errors.user_lastname ? 'border-red-500' : ''} />
                                        {errors.user_lastname && <p className="text-sm text-red-500 mt-1">{errors.user_lastname}</p>}
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="username">Username</Label>
                                        <Input id="username" value={data.username} onChange={(e) => setData('username', e.target.value)} className={errors.username ? 'border-red-500' : ''} />
                                        {errors.username && <p className="text-sm text-red-500 mt-1">{errors.username}</p>}
                                    </div>
                                    <div>
                                        <Label htmlFor="emailadd">Email</Label>
                                        <Input id="emailadd" type="email" value={data.emailadd} onChange={(e) => setData('emailadd', e.target.value)} className={errors.emailadd ? 'border-red-500' : ''} />
                                        {errors.emailadd && <p className="text-sm text-red-500 mt-1">{errors.emailadd}</p>}
                                    </div>
                                </div>
                                <div>
                                    <Label htmlFor="password">New Password (leave blank to keep current)</Label>
                                    <Input id="password" type="password" value={data.password} onChange={(e) => setData('password', e.target.value)} className={errors.password ? 'border-red-500' : ''} />
                                    {errors.password && <p className="text-sm text-red-500 mt-1">{errors.password}</p>}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Organization</CardTitle>
                                <CardDescription>Level, group, and company</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <Label>User Level</Label>
                                        <Select value={data.user_levelid} onValueChange={(value) => setData('user_levelid', value)}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select level" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {userLevels.map(level => (
                                                    <SelectItem key={level.id} value={level.id.toString()}>{level.levelname}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.user_levelid && <p className="text-sm text-red-500 mt-1">{errors.user_levelid}</p>}
                                    </div>
                                    <div>
                                        <Label>User Group</Label>
                                        <Select value={data.user_groupid} onValueChange={(value) => setData('user_groupid', value)}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select group" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {userGroups.map(group => (
                                                    <SelectItem key={group.id} value={group.id.toString()}>{group.groupname}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.user_groupid && <p className="text-sm text-red-500 mt-1">{errors.user_groupid}</p>}
                                    </div>
                                    <div>
                                        <Label>Company</Label>
                                        <Select value={data.companyid} onValueChange={(value) => setData('companyid', value)}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select company" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {companies.map(company => (
                                                    <SelectItem key={company.id} value={company.id.toString()}>{company.clientname}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.companyid && <p className="text-sm text-red-500 mt-1">{errors.companyid}</p>}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <div className="flex justify-end gap-3 pt-2">
                            <Link href={route('user-management.index')}>
                                <Button variant="outline">Cancel</Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                <Save className="mr-2 h-4 w-4" />
                                {processing ? 'Updating...' : 'Update User'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </Layout>
    );
}


