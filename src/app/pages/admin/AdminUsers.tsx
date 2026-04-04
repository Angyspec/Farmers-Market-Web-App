import { useState } from 'react';
import { useNavigate } from 'react-router';
import { UserCheck, UserX, CheckCircle } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { useAuth } from '../../contexts/AuthContext';
import { useUsers } from '../../hooks/useUsers';
import { useProducts } from '../../hooks/useProducts';
import { toast } from 'sonner';

export function AdminUsers() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);

  if (!user || user.role !== 'admin') {
    navigate('/');
    return null;
  }

  const { users, updateUser } = useUsers();
  const { products } = useProducts();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-NG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleApproveUser = async (userId: string) => {
    try {
      await updateUser(userId, { approved: true });
      const userToApprove = users.find(u => u.id === userId);
      toast.success(`${userToApprove?.name || 'User'} has been approved`);
    } catch {
      toast.error('Failed to approve user');
    }
  };

  const handleRejectUser = async (userId: string) => {
    try {
      await updateUser(userId, { approved: false });
      toast.success('User has been rejected');
    } catch {
      toast.error('Failed to reject user');
    }
  };

  const allUsers = users.filter(u => u.role !== 'admin');
  const buyers = users.filter(u => u.role === 'buyer');
  const farmers = users.filter(u => u.role === 'farmer' && u.approved);
  const pendingFarmers = users.filter(u => u.role === 'farmer' && !u.approved);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl mb-2">User Management</h1>
          <p className="text-gray-600">Manage all users and approve farmer accounts</p>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList>
            <TabsTrigger value="all">
              All Users ({allUsers.length})
            </TabsTrigger>
            <TabsTrigger value="buyers">
              Buyers ({buyers.length})
            </TabsTrigger>
            <TabsTrigger value="farmers">
              Farmers ({farmers.length})
            </TabsTrigger>
            <TabsTrigger value="pending">
              Pending ({pendingFarmers.length})
              {pendingFarmers.length > 0 && (
                <Badge className="ml-2 bg-orange-600">{pendingFarmers.length}</Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* All Users */}
          <TabsContent value="all">
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Joined</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {allUsers.map((u) => (
                        <TableRow key={u.id}>
                          <TableCell className="font-medium">{u.name}</TableCell>
                          <TableCell>{u.email}</TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="capitalize">{u.role}</Badge>
                          </TableCell>
                          <TableCell>{u.location || '-'}</TableCell>
                          <TableCell>{formatDate(u.createdAt)}</TableCell>
                          <TableCell>
                            {u.role === 'farmer' ? (
                              <Badge variant={u.approved ? 'default' : 'secondary'}>
                                {u.approved ? 'Approved' : 'Pending'}
                              </Badge>
                            ) : (
                              <Badge>Active</Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Buyers */}
          <TabsContent value="buyers">
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Joined</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {buyers.map((u) => (
                        <TableRow key={u.id}>
                          <TableCell className="font-medium">{u.name}</TableCell>
                          <TableCell>{u.email}</TableCell>
                          <TableCell>{u.phone || '-'}</TableCell>
                          <TableCell>{u.location || '-'}</TableCell>
                          <TableCell>{formatDate(u.createdAt)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Approved Farmers */}
          <TabsContent value="farmers">
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Joined</TableHead>
                        <TableHead>Products</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {farmers.map((u) => {
                        const productCount = products.filter(p => p.farmerId === u.id).length;
                        return (
                          <TableRow key={u.id}>
                            <TableCell className="font-medium">{u.name}</TableCell>
                            <TableCell>{u.email}</TableCell>
                            <TableCell>{u.phone || '-'}</TableCell>
                            <TableCell>{u.location || '-'}</TableCell>
                            <TableCell>{formatDate(u.createdAt)}</TableCell>
                            <TableCell>{productCount}</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pending Farmers */}
          <TabsContent value="pending">
            {pendingFarmers.length > 0 ? (
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Phone</TableHead>
                          <TableHead>Location</TableHead>
                          <TableHead>Applied</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pendingFarmers.map((u) => (
                          <TableRow key={u.id}>
                            <TableCell className="font-medium">{u.name}</TableCell>
                            <TableCell>{u.email}</TableCell>
                            <TableCell>{u.phone || '-'}</TableCell>
                            <TableCell>{u.location || '-'}</TableCell>
                            <TableCell>{formatDate(u.createdAt)}</TableCell>
                            <TableCell>
                              <div className="flex justify-end gap-2">
                                <Button
                                  size="sm"
                                  className="bg-green-600 hover:bg-green-700"
                                  onClick={() => handleApproveUser(u.id)}
                                >
                                  <UserCheck className="h-4 w-4 mr-1" />
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-red-600 hover:text-red-700"
                                  onClick={() => handleRejectUser(u.id)}
                                >
                                  <UserX className="h-4 w-4 mr-1" />
                                  Reject
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-16 text-center">
                  <div className="max-w-md mx-auto">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="h-8 w-8 text-green-600" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">All caught up!</h3>
                    <p className="text-gray-600">
                      There are no pending farmer approvals at the moment
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
