"use client";
import React, { useEffect, useState } from "react";
import { Button } from "../../components/button";
import { Card, CardHeader, CardContent } from "../../components/card";
import { Input } from "../../components/input";
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell,
} from "../../components/table"; // ✅ your provided table
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../../components/tabs";
import { Star } from "lucide-react";
import api from "../../services/api.js";
import toast from "react-hot-toast";

export default function AdminReviewsPage() {
    const [reviews, setReviews] = useState([]);
    const [filter, setFilter] = useState("");
    const [activeTab, setActiveTab] = useState("all");
    const [loading, setLoading] = useState(false);

    const fetchReviews = async (type = "all") => {
        setLoading(true);
        try {
            let url = "/reviews";
            if (type === "pending") url = "/reviews/pending";
            if (type === "approved") url = "/reviews/approved";
            const res = await api.get(url);
            setReviews(res.data);
        } catch (error) {
            toast.error("Failed to fetch reviews");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews(activeTab);
    }, [activeTab]);

    const handleApprove = async (id) => {
        try {
            await api.put(`/reviews/${id}`, { isApproved: true });
            toast.success("Review approved");
            fetchReviews(activeTab);
        } catch {
            toast.error("Error approving review");
        }
    };

    const handleReject = async (id) => {
        try {
            await api.put(`/reviews/${id}/spam`);
            toast.success("Review marked as spam");
            fetchReviews(activeTab);
        } catch {
            toast.error("Error marking review as spam");
        }
    };

    const handleDelete = async (id) => {
        if (confirm("Delete this review?")) {
            try {
                await api.delete(`/reviews/${id}`);
                toast.success("Review deleted");
                fetchReviews(activeTab);
            } catch {
                toast.error("Error deleting review");
            }
        }
    };

    const filtered = reviews.filter(
        (r) =>
            r.title?.toLowerCase().includes(filter.toLowerCase()) ||
            r.comment?.toLowerCase().includes(filter.toLowerCase())
    );

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold flex items-center gap-2 mb-4">
                <Star className="text-yellow-500" /> Reviews & Ratings
            </h1>

            <Tabs defaultValue="all" onValueChange={setActiveTab}>
                <TabsList className="mb-4">
                    <TabsTrigger value="all">All Reviews</TabsTrigger>
                    <TabsTrigger value="pending">Pending</TabsTrigger>
                    <TabsTrigger value="approved">Approved</TabsTrigger>
                </TabsList>

                <div className="flex justify-between items-center mb-4">
                    <Input
                        placeholder="Search by title or comment..."
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="w-1/3"
                    />
                </div>

                <TabsContent value={activeTab}>
                    <Card>
                        <CardHeader>
                            {loading ? (
                                <p>Loading...</p>
                            ) : (
                                <p className="text-gray-500">
                                    {filtered.length} review{filtered.length !== 1 ? "s" : ""}
                                </p>
                            )}
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>ID</TableHead>
                                        <TableHead>Product</TableHead>
                                        <TableHead>User</TableHead>
                                        <TableHead>Rating</TableHead>
                                        <TableHead>Comment</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {!loading &&
                                        filtered.map((review) => (
                                            <TableRow key={review.id}>
                                                <TableCell>{review.id}</TableCell>
                                                <TableCell>{review.productId}</TableCell>
                                                <TableCell>{review.userId}</TableCell>
                                                <TableCell>
                                                    <div className="flex gap-1">
                                                        {[...Array(review.rating)].map((_, i) => (
                                                            <Star
                                                                key={i}
                                                                className="text-yellow-500 w-4 h-4"
                                                            />
                                                        ))}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="max-w-[300px] truncate">
                                                    {review.comment || "-"}
                                                </TableCell>
                                                <TableCell>
                                                    {review.isApproved ? (
                                                        <span className="text-green-600 font-medium">
                              Approved
                            </span>
                                                    ) : (
                                                        <span className="text-yellow-600 font-medium">
                              Pending
                            </span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {!review.isApproved && (
                                                        <Button
                                                            size="sm"
                                                            onClick={() => handleApprove(review.id)}
                                                            className="mr-2"
                                                        >
                                                            Approve
                                                        </Button>
                                                    )}
                                                    <Button
                                                        size="sm"
                                                        variant="destructive"
                                                        onClick={() => handleReject(review.id)}
                                                        className="mr-2"
                                                    >
                                                        Spam
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => handleDelete(review.id)}
                                                    >
                                                        Delete
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
