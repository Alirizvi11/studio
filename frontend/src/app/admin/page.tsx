import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Database, FileText, BarChart2 } from 'lucide-react';

const AdminPage = () => {
    return (
        <>
            <Header />
            <main className="container mx-auto px-4 md:px-6 py-24 sm:py-32">
                <div className="max-w-4xl mx-auto">
                    <div className="text-center space-y-4 mb-16">
                        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
                            Admin Dashboard
                        </h1>
                        <p className="text-lg text-muted-foreground">
                            Manage schema, view logs, and monitor record integrity with an Oracle-style interface.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        <Card className="hover:border-primary/50 hover:shadow-lg transition-all">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Database /> Schema Management
                                </CardTitle>
                                <CardDescription>Define and update data schemas.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">Coming soon...</p>
                            </CardContent>
                        </Card>
                        <Card className="hover:border-primary/50 hover:shadow-lg transition-all">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FileText /> Transaction Logs
                                </CardTitle>
                                <CardDescription>Review all blockchain interactions.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">Coming soon...</p>
                            </CardContent>
                        </Card>
                        <Card className="hover:border-primary/50 hover:shadow-lg transition-all">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BarChart2 /> Integrity Analytics
                                </CardTitle>
                                <CardDescription>Monitor data verification metrics.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">Coming soon...</p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
            <Footer />
        </>
    );
};

export default AdminPage;
