import { useState, useEffect } from "react";
import {useQuery, useMutation, useQueryClient} from "@tanstack/react-query";
import toast from "react-hot-toast";
import { queryClient } from "../lib/queryClient";
import { apiRequest } from "../lib/queryClient";
import { isUnauthorizedError } from "../lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "../components/card";
import { Button } from "../components/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../components/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "../components/table";
import { Badge } from "../components/badge";
import { Skeleton } from "../components/skeleton";
import {
    Users,
    UserCheck,
    UserX,
    Shield,
    Plus,
    Edit,
    Trash,
    Lock,
    Play,
    Pause,
    Eye,
    Clock,
    MoreHorizontal,
} from "lucide-react";
import AddUserModal from "../components/modals/AddUserModal";
import EditPermissionsModal from "../components/modals/EditPermissionsModal";
import AdminPasswordModal from "../components/modals/AdminPasswordModal";
import { useAuth } from "../context/AuthContext.jsx";
import { useRoles } from "../context/rolesContext.jsx";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "../components/dropdown-menu.jsx";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "../components/dialog.jsx";
import { Label } from "../components/label.jsx";
import { Input } from "../components/input.jsx";

export default function UserManagement() {
    const [roleFilter, setRoleFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");

    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    const {
        user,
        authForm,
        users,
        createUserMutation,
        updateUserMutation,
        updateUserRoleMutation,
        isUserDialogOpen,
        setIsUserDialogOpen,
        editingUser,
        setEditingUser,
        showPermissionsModal,
        setShowPermissionsModal,
    } = useAuth();
    // console.log(users)
    const currentUser = user;

    const { roles } = useRoles();
    const getRoleName = (roleId) => {
        return roles?.find((r) => r.id === roleId)?.name || `Role #${roleId}`;
    };

    const queryClient = useQueryClient();

    const deleteMutation = useMutation({
        mutationFn: async (id) => apiRequest("delete", `/users/${id}`),
        onSuccess: () => {
            queryClient.invalidateQueries(["users"]);
            toast.success("User deleted successfully");
        },
        onError: (err) => {
            toast.error(err.message || "Failed to delete user");
        },
    });

    const filteredUsers =
        users?.filter((user) => {
            const matchesRole = roleFilter === "all" || user.role === roleFilter;
            const matchesStatus =
                statusFilter === "all" || user.status === statusFilter;
            return matchesRole && matchesStatus;
        }) || [];

    const handleEditPermissions = (user) => {
        setSelectedUser(user);
        setShowPermissionsModal(true);
    };

    const handleChangePassword = (user) => {
        setSelectedUser(user);
        setShowPasswordModal(true);
    };

    const handleEdit = (user) => {
        setEditingUser(user);
        authForm.reset({
            username: user.username,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
        });
        setIsUserDialogOpen(true);
    };

    /*const suspendUserMutation = useMutation({
      mutationFn: async ({ userId, suspend }) => {
        await apiRequest(`/api/admin/user/${userId}/suspend`, "POST", {
          suspend,
        });
      },
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries({ queryKey: ["/api/users"] });
        toast({
          title: "Success",
          description: `User ${variables.suspend ? "suspended" : "unsuspended"} successfully`,
        });
      },
      onError: (error) => {
        if (isUnauthorizedError(error)) {
          toast({
            title: "Unauthorized",
            description: "You are logged out. Logging in again...",
            variant: "destructive",
          });
          setTimeout(() => {
            window.location.href = "/api/login";
          }, 500);
          return;
        }
        toast({
          title: "Error",
          description: "Failed to update user status",
          variant: "destructive",
        });
      },
    });

    const impersonateUserMutation = useMutation({
      mutationFn: async (userId) => {
        const response = await apiRequest(
          `/api/admin/impersonate/${userId}`,
          "POST",
        );
        return response;
      },
      onSuccess: (data) => {
        // Store the impersonation token and reload to switch user context
        localStorage.setItem("token", data.token);
        toast({
          title: "Impersonation Started",
          description: `Now logged in as ${data.user.username}`,
        });
        // Reload to update the entire app context with the impersonated user
        // Wait for any other pending operations before reloading
        Promise.all([
          queryClient.cancelQueries(), // Cancel any in-flight queries
        ]).then(() => {
          setTimeout(() => {
            window.location.reload();
          }, 1000);
        });
      },
      onError: (error) => {
        toast({
          title: "Error",
          description: error.message || "Failed to impersonate user",
          variant: "destructive",
        });
      },
    });*/

    /*const handleSuspendUser = (user) => {
      const action = user.status === "suspended" ? "unsuspend" : "suspend";
      if (confirm(`Are you sure you want to ${action} ${user.username}?`)) {
        suspendUserMutation.mutate({
          userId: user.id,
          suspend: user.status !== "suspended",
        });
      }
    };*/

    /*const handleImpersonateUser = (user) => {
      if (user.status === "suspended") {
        toast({
          title: "Error",
          description: "Cannot impersonate suspended user",
          variant: "destructive",
        });
        return;
      }

      if (
        confirm(
          `Impersonate ${user.username}? You will be logged in as this user to test their functionality.`,
        )
      ) {
        impersonateUserMutation.mutate(user.id);
      }
    };*/

    const handleDelete = (userId) => {
        if (window.confirm("Are you sure you want to delete this user?")) {
            deleteMutation.mutate(userId); // ✅ fix: pass plain id
        }
    };


    const onCreateSubmit = () => {
        createUserMutation.mutate({
            username: authForm.watch("username"),
            email: authForm.watch("email"),
            password: authForm.watch("password"),
            firstName: authForm.watch("firstName"),
            lastName: authForm.watch("lastName"),
            roleId: authForm.watch("roleId"),
            status: authForm.watch("status"),
            createdBy: user.id,
        });
    };

    const onEditSubmit = () => {
        updateUserMutation.mutate({
            id: editingUser.id,
            username: authForm.watch("username"),
            email: authForm.watch("email"),
            password: authForm.watch("password"),
            firstName: authForm.watch("firstName"),
            lastName: authForm.watch("lastName"),
            roleId: authForm.watch("roleId"),
            status: authForm.watch("status"),
            createdBy: user.id,
        });
    };

    const handleRoleChange = (userId, roleId) => {
        updateUserRoleMutation.mutate({
            id: userId,
            roleId: roleId,
            updatedBy: user.id,
        });
    };

    const getRoleColor = (role) => {
        switch (role) {
            case "admin":
                return "bg-red-100 text-red-800";
            case "manager":
                return "bg-blue-100 text-blue-800";
            case "user":
                return "bg-gray-100 text-gray-800";
            default:
                return "bg-green-100 text-green-800"; // Custom roles get green
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "active":
                return "bg-green-100 text-green-800";
            case "inactive":
                return "bg-yellow-100 text-yellow-800";
            case "suspended":
                return "bg-red-100 text-red-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    const totalUsers = users?.length || 0;
    const activeUsers = users?.filter((u) => u.status === "active").length || 0;
    const adminUsers =
        users?.filter((u) => getRoleName(u.roleId) === "admin").length || 0;

    // Get role display name for showing in table
    const getRoleDisplayName = (roleName) => {
        const role = roles?.find((r) => r.name === roleName);
        return role ? role.displayName : roleName;
    };

    return (
        <div>
            {/* Page Header */}
            <div className="mb-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            User Management
                        </h1>
                        <p className="text-gray-600 mt-2">
                            Manage system users and their permissions.
                        </p>
                    </div>
                    <Button
                        // size={"sm"}
                        onClick={() => setIsUserDialogOpen(true)}
                        data-testid="button-add-user"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Add User
                    </Button>
                </div>
            </div>

            {/* User Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Total Users</p>
                                <p
                                    className="text-3xl font-bold text-gray-900 mt-2"
                                    data-testid="text-total-users"
                                >
                                    {totalUsers}
                                </p>
                            </div>
                            <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                <Users className="text-blue-600 w-6 h-6" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">
                                    Active Users
                                </p>
                                <p
                                    className="text-3xl font-bold text-gray-900 mt-2"
                                    data-testid="text-active-users"
                                >
                                    {activeUsers}
                                </p>
                            </div>
                            <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                                <UserCheck className="text-green-600 w-6 h-6" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Admin Users</p>
                                <p
                                    className="text-3xl font-bold text-gray-900 mt-2"
                                    data-testid="text-admin-users"
                                >
                                    {adminUsers}
                                </p>
                            </div>
                            <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                                <Shield className="text-purple-600 w-6 h-6" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredUsers.length > 0 &&
                    filteredUsers.map((user) => (
                        <Card
                            key={user.id}
                            className="shadow-sm hover:shadow-md transition rounded-2xl mb-6"
                        >
                            <CardContent className="p-6">
                                <div className="flex justify-between items-start">
                                    <div className="space-y-4">
                                        {/* User Info */}
                                        <div className="flex items-center space-x-3">
                                            {user.profileImageUrl ? (
                                                <img
                                                    className="h-12 w-12 rounded-full object-cover"
                                                    src={user.profileImageUrl}
                                                    alt={`${user.firstName} ${user.lastName}`}
                                                    onError={(e) => {
                                                        e.currentTarget.onerror = null;
                                                        e.currentTarget.src = Avatar;
                                                    }}
                                                />
                                            ) : (
                                                <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                          <span className="text-primary-600 font-medium text-sm">
                            {user.firstName?.[0]}
                              {user.lastName?.[0]}
                          </span>
                                                </div>
                                            )}
                                            <div className="flex flex-col">
                                                <div className="text-lg font-semibold text-gray-900">
                                                    {getRoleName(user.roleId) === "admin"
                                                        ? "Admin"
                                                        : `${user.firstName} ${user.lastName}`}
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    {user.email}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Role & Status */}
                                        <div className="flex items-center space-x-2">
                                            <Badge className={getRoleColor(getRoleName(user.roleId))}>
                                                {getRoleName(user.roleId)}
                                            </Badge>
                                            <Badge className={getStatusColor(user.status)}>
                                                {user.status}
                                            </Badge>
                                        </div>

                                        {/* Last Login */}
                                        <div className="text-xs text-gray-500 flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            Last Login:{" "}
                                            {user.updatedAt
                                                ? new Date(user.updatedAt).toLocaleDateString()
                                                : "Never"}
                                        </div>

                                        {/* Permissions */}
                                        <div className="flex flex-wrap gap-1 text-sm">
                                            {getRoleName(user.roleId) === "admin" ? (
                                                <Badge className="bg-blue-100 text-blue-800">
                                                    All Modules
                                                </Badge>
                                            ) : (
                                                <Badge className="bg-gray-100 text-gray-800">
                                                    Limited
                                                </Badge>
                                            )}
                                        </div>
                                    </div>

                                    {/* Actions Dropdown */}

                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="rounded-full"
                                            >
                                                <MoreHorizontal className="w-5 h-5 text-gray-500" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="w-50">
                                            <DropdownMenuItem
                                                onClick={() => handleChangePassword(user)}
                                            >
                                                <Lock className="w-4 h-4 mr-2" />
                                                Change Password
                                            </DropdownMenuItem>
                                            {/*<DropdownMenuItem onClick={() => handleSuspendUser(user)}>
                        {user.status === "suspended" ? (
                          <Play className="w-4 h-4 mr-2 text-green-600" />
                        ) : (
                          <Pause className="w-4 h-4 mr-2 text-orange-600" />
                        )}
                        {user.status === "suspended" ? "Unsuspend" : "Suspend"}
                      </DropdownMenuItem>*/}
                                            {/*<DropdownMenuItem
                        onClick={() => handleImpersonateUser(user)}
                        disabled={
                          user.id === currentUser?.id ||
                          user.status === "suspended"
                        }
                      >
                        <Eye className="w-4 h-4 mr-2 text-blue-600" />
                        Login as User
                      </DropdownMenuItem>*/}
                                            <DropdownMenuItem onClick={() => handleEdit(user)}>
                                                <Edit className="w-4 h-4 mr-2" />
                                                Edit Details
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() => handleEditPermissions(user)}
                                            >
                                                <Shield className="w-4 h-4 mr-2" />
                                                Edit Permissions
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() => handleDelete(user.id)}
                                                className="text-red-600"
                                                disabled={user.id === currentUser?.id}
                                            >
                                                <Trash className="w-4 h-4 mr-2" />
                                                Delete
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
            </div>

            {/* Modals */}

            {/*Add User Modal*/}
            <Dialog
                open={isUserDialogOpen}
                onOpenChange={(open) => {
                    setIsUserDialogOpen(open);
                    if (open) {
                        authForm.reset({
                            username: "",
                            email: "",
                            password: "",
                            confirmPassword: "",
                            firstName: "",
                            lastName: "",
                            roleId: 0,
                            status: "",
                            createdBy: 0,
                        });
                    }
                }}
            >
                <DialogContent className="max-w-sm max-h-[80vh] overflow-y-auto p-4 sm:p-5 rounded-xl ">
                    <DialogHeader>
                        <DialogTitle>
                            {editingUser ? "Edit User" : "Create New User"}
                        </DialogTitle>
                    </DialogHeader>

                    <form
                        onSubmit={authForm.handleSubmit(
                            editingUser ? onEditSubmit : onCreateSubmit,
                        )}
                        className="mt-6 space-y-4"
                    >
                        <div>
                            <Label htmlFor="username">Username *</Label>
                            <Input
                                id="username"
                                type="username"
                                required
                                value={authForm.watch("username")}
                                onChange={(e) => authForm.setValue("username", e.target.value)}
                                placeholder="Enter username"
                                data-testid="input-user-username"
                            />
                        </div>

                        <div>
                            <Label htmlFor="email">Email Address *</Label>
                            <Input
                                id="email"
                                type="email"
                                required
                                value={authForm.watch("email")}
                                onChange={(e) => authForm.setValue("email", e.target.value)}
                                placeholder="Enter email address"
                                data-testid="input-user-email"
                            />
                        </div>

                        <div>
                            <Label htmlFor="firstName">First Name *</Label>
                            <Input
                                id="firstName"
                                type="text"
                                required
                                value={authForm.watch("firstName")}
                                onChange={(e) => authForm.setValue("firstName", e.target.value)}
                                placeholder="Enter first name"
                                data-testid="input-user-first-name"
                            />
                        </div>

                        <div>
                            <Label htmlFor="lastName">Last Name *</Label>
                            <Input
                                id="lastName"
                                type="text"
                                required
                                value={authForm.watch("lastName")}
                                onChange={(e) => authForm.setValue("lastName", e.target.value)}
                                placeholder="Enter last name"
                                data-testid="input-user-last-name"
                            />
                        </div>

                        {editingUser ? null : (
                            <div>
                                <Label htmlFor="password">Password *</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    required
                                    value={authForm.watch("password")}
                                    onChange={(e) =>
                                        authForm.setValue("password", e.target.value)
                                    }
                                    placeholder="Enter password (min 6 characters)"
                                    data-testid="input-user-password"
                                />
                            </div>
                        )}
                        {editingUser ? null : (
                            <div>
                                <Label htmlFor="confirmPassword">Confirm Password *</Label>
                                <Input
                                    id="confirmPassword"
                                    type="password"
                                    required
                                    value={authForm.watch("confirmPassword")}
                                    onChange={(e) =>
                                        authForm.setValue("confirmPassword", e.target.value)
                                    }
                                    placeholder="Confirm password"
                                    data-testid="input-user-confirm-password"
                                />
                            </div>
                        )}

                        {editingUser ? null : (
                            <div>
                                <Label htmlFor="role">Role</Label>
                                <Select
                                    id="role"
                                    value={
                                        authForm.watch("roleId")
                                            ? authForm.watch("roleId").toString()
                                            : undefined
                                    }
                                    onValueChange={(value) =>
                                        authForm.setValue(
                                            "roleId",
                                            value === "unassigned" ? undefined : Number(value), // store as number for API
                                        )
                                    }
                                >
                                    <SelectTrigger data-testid="select-assignee">
                                        <SelectValue placeholder="Select role..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="unassigned">Unassigned</SelectItem>
                                        {roles.map((role) => (
                                            <SelectItem key={role.id} value={role.id.toString()}>
                                                {role.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}

                        <div>
                            <Label htmlFor="status">Status</Label>
                            <Select
                                id="status"
                                value={
                                    authForm.watch("status")
                                        ? authForm.watch("status").toString()
                                        : undefined
                                }
                                onValueChange={(value) => authForm.setValue("status", value)}
                            >
                                <SelectTrigger data-testid="select-user-status">
                                    <SelectValue placeholder="Select status..." />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="inactive">Inactive</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex items-center justify-end space-x-4 pt-6 ">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setIsUserDialogOpen(false);
                                    setEditingUser(null);
                                }}
                                data-testid="button-cancel-user"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={
                                    createUserMutation.isPending || updateUserMutation.isPending
                                }
                                data-testid="button-save-user"
                            >
                                {editingUser
                                    ? updateUserMutation.isPending
                                        ? "Updating..."
                                        : "Update User"
                                    : createUserMutation.isPending
                                        ? "Creating..."
                                        : "Create User"}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <EditPermissionsModal
                isOpen={showPermissionsModal}
                onClose={() => setShowPermissionsModal(false)}
                selectedUser={selectedUser}
            />

            <AdminPasswordModal
                open={showPasswordModal}
                onClose={() => setShowPasswordModal(false)}
                user={selectedUser}
            />
        </div>
    );
}
