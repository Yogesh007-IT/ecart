import { db } from "../../db/index.js";
import { roles, userPermissions, users } from "../../db/schema.js";
import { eq } from "drizzle-orm";

export const getAllUserPermissions = async (req, res) => {
  try {
    // Fetch all users with their role
    const allUsers = await db
      .select({
        id: users.id,
        username: users.username,
        roleId: users.roleId,
      })
      .from(users);

    // Fetch all roles
    const allRoles = await db.select().from(roles);

    // Fetch all user-specific permissions
    const allUserPermissions = await db.select().from(userPermissions);

    // Combine into a structured object
    const result = allUsers.map((user) => {
      const role = allRoles.find((r) => r.id === user.roleId);

      // Role-based permissions
      const rolePerms = role?.permissions || {};

      // User-specific overrides
      const userPerms = allUserPermissions
        .filter((p) => p.userId === user.id)
        .reduce((acc, p) => {
          acc[p.module] = {
            canRead: p.canRead,
            canWrite: p.canWrite,
            canDelete: p.canDelete,
          };
          return acc;
        }, {});

      // Merge role + user permissions (user overrides role)
      const modules = new Set([
        ...Object.keys(rolePerms),
        ...Object.keys(userPerms),
      ]);

      const mergedPerms = {};
      modules.forEach((module) => {
        mergedPerms[module] = {
          canRead:
            userPerms[module]?.canRead ?? rolePerms[module]?.read ?? false,
          canWrite:
            userPerms[module]?.canWrite ?? rolePerms[module]?.write ?? false,
          canDelete:
            userPerms[module]?.canDelete ?? rolePerms[module]?.delete ?? false,
        };
      });

      return {
        id: user.id,
        username: user.username,
        role: role?.name,
        permissions: mergedPerms,
      };
    });

    res.json({ users: result });
  } catch (error) {
    console.error("Error fetching all user permissions:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
