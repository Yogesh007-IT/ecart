import { db } from "../db/sql.js";
import { users, roles } from "../db/schema.js";
import { eq, ilike, and } from "drizzle-orm";
import bcrypt from "bcrypt";

// ✅ List all customers (with search + filters)
export const getAllCustomers = async (req, res) => {
    try {
        const { search = "", status = "" } = req.query;

        // Assuming customer role is named 'customer' or 'Customer'
        const customerRole = await db
            .select({ id: roles.id })
            .from(roles)
            .where(ilike(roles.name, "customer"));

        const roleId = customerRole[0]?.id;
        if (!roleId) return res.json({ success: true, data: [] });

        let conditions = [eq(users.roleId, roleId)];
        if (search) conditions.push(ilike(users.username, `%${search}%`));
        if (status) conditions.push(eq(users.status, status));

        const results = await db.query.users.findMany({
            where: and(...conditions),
            orderBy: (u) => u.id,
        });

        res.json({ success: true, data: results });
    } catch (error) {
        console.error("Error fetching customers:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Get single customer
export const getCustomerById = async (req, res) => {
    try {
        const { id } = req.params;
        const [customer] = await db.query.users.findMany({
            where: eq(users.id, Number(id)),
        });
        if (!customer)
            return res.status(404).json({ success: false, message: "Customer not found" });

        res.json({ success: true, data: customer });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Add a new customer manually
export const createCustomer = async (req, res) => {
    try {
        const {
            username,
            email,
            password,
            firstName,
            lastName,
            status,
            createdBy,
        } = req.body;

        if (!username || !email || !password)
            return res
                .status(400)
                .json({ success: false, message: "username, email, and password required" });

        const customerRole = await db
            .select()
            .from(roles)
            .where(ilike(roles.name, "customer"));

        const roleId = customerRole[0]?.id;
        if (!roleId)
            return res
                .status(400)
                .json({ success: false, message: "Customer role not found" });

        const hashed = await bcrypt.hash(password, 10);

        const [newCustomer] = await db
            .insert(users)
            .values({
                username,
                email,
                password: hashed,
                firstName,
                lastName,
                status: status || "active",
                roleId,
                createdBy,
            })
            .returning();

        res
            .status(201)
            .json({ success: true, message: "Customer created successfully", data: newCustomer });
    } catch (error) {
        console.error("Error creating customer:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Update customer
export const updateCustomer = async (req, res) => {
    try {
        const { id } = req.params;
        const { firstName, lastName, email, status } = req.body;

        const [updated] = await db
            .update(users)
            .set({ firstName, lastName, email, status, updatedAt: new Date() })
            .where(eq(users.id, Number(id)))
            .returning();

        if (!updated)
            return res.status(404).json({ success: false, message: "Customer not found" });

        res.json({ success: true, message: "Customer updated", data: updated });
    } catch (error) {
        console.error("Error updating customer:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// ✅ Delete customer
export const deleteCustomer = async (req, res) => {
    try {
        const { id } = req.params;
        await db.delete(users).where(eq(users.id, Number(id)));
        res.json({ success: true, message: "Customer deleted successfully" });
    } catch (error) {
        console.error("Error deleting customer:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};
