import React from "react";

function AttributeList({ attributes, setEditAttribute, deleteAttribute }) {
    return (
        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
            <h3 className="text-lg font-semibold mb-3 text-gray-700">Attributes</h3>

            <table className="w-full text-sm border-collapse">
                <thead>
                <tr className="bg-gray-100 text-gray-600 uppercase text-xs">
                    <th className="px-3 py-2 text-left">Name</th>
                    <th className="px-3 py-2 text-left">Display Name</th>
                    <th className="px-3 py-2 text-center">Status</th>
                    <th className="px-3 py-2 text-center">Actions</th>
                </tr>
                </thead>
                <tbody>
                {attributes.map((attr) => (
                    <tr
                        key={attr.id}
                        className="border-b hover:bg-gray-50 transition-colors"
                    >
                        <td className="px-3 py-2">{attr.name}</td>
                        <td className="px-3 py-2">{attr.displayName}</td>
                        <td className="px-3 py-2 text-center">
                            {attr.isActive ? (
                                <span className="text-green-600 font-medium">Active</span>
                            ) : (
                                <span className="text-red-600 font-medium">Inactive</span>
                            )}
                        </td>
                        <td className="px-3 py-2 flex justify-center gap-2">
                            <button
                                onClick={() => setEditAttribute(attr)}
                                className="bg-green-100 text-green-700 hover:bg-green-200 px-2 py-1 rounded-md text-xs font-medium"
                            >
                                Edit
                            </button>
                            <button
                                onClick={() => deleteAttribute(attr.id)}
                                className="bg-red-100 text-red-700 hover:bg-red-200 px-2 py-1 rounded-md text-xs font-medium"
                            >
                                Delete
                            </button>
                        </td>
                    </tr>
                ))}
                {attributes.length === 0 && (
                    <tr>
                        <td
                            colSpan="4"
                            className="text-center py-3 text-gray-500 italic"
                        >
                            No attributes found.
                        </td>
                    </tr>
                )}
                </tbody>
            </table>
        </div>
    );
}

export default AttributeList;
