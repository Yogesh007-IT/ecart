import React, { useState, useEffect } from "react";
import DOMPurify from "dompurify"; // npm install dompurify
import api from "../services/api.js"; // ✅ centralized axios instance

/**
 * BlogPostDisplay.jsx
 * Fetches and displays a blog post by ID or slug from your API.
 *
 * Usage:
 * <BlogPostDisplay postId={1} />
 * <BlogPostDisplay slug="my-first-post" />
 */
const BlogPostDisplay = ({ postId, slug }) => {
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchPost();
    }, [postId, slug]);

    const fetchPost = async () => {
        try {
            setLoading(true);
            let response;

            if (postId) {
                response = await api.get(`/posts/${postId}`);
            } else if (slug) {
                response = await api.get(`/posts/slug/${slug}`);
            } else {
                setError("No post ID or slug provided");
                return;
            }

            const data = response.data;

            if (data.success) {
                setPost(data.post);
            } else {
                setError(data.message || "Post not found");
            }
        } catch (err) {
            console.error("Error fetching post:", err);
            setError("Failed to load post");
        } finally {
            setLoading(false);
        }
    };

    // Loading State
    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-lg text-gray-500 animate-pulse">
                    Loading post...
                </div>
            </div>
        );
    }

    // Error / Not Found States
    if (error === "Post not found") {
        return (
            <div className="text-center py-20 text-gray-500">
                <h2 className="text-2xl font-semibold mb-2">Post not found</h2>
                <p>It looks like this post doesn’t exist or was removed.</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-20 text-red-500">
                <p>{error}</p>
            </div>
        );
    }

    // No post yet
    if (!post) return null;

    return (
        <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8 py-10 bg-white rounded-2xl shadow-sm">
            {/* Post Header */}
            <header className="mb-8 border-b border-gray-200 pb-6">
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                    {post.title}
                </h1>

                {post.excerpt && (
                    <p className="text-xl text-gray-600 italic">{post.excerpt}</p>
                )}

                <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-500">
                    <span>
                        Published:{" "}
                        {new Date(post.created_at).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                        })}
                    </span>

                    {post.updated_at !== post.created_at && (
                        <span>
                            Updated:{" "}
                            {new Date(post.updated_at).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                            })}
                        </span>
                    )}
                </div>
            </header>

            {/* Post Content */}
            <div
                className="prose prose-lg prose-blue max-w-none"
                dangerouslySetInnerHTML={{
                    __html: DOMPurify.sanitize(post.content || ""),
                }}
            />

            {/* Optional: Author Footer */}
            {post.author && (
                <footer className="mt-10 pt-6 border-t border-gray-200">
                    <p className="text-sm text-gray-500">
                        Written by{" "}
                        <span className="font-medium text-gray-800">
                            {post.author}
                        </span>
                    </p>
                </footer>
            )}
        </div>
    );
};

export default BlogPostDisplay;
