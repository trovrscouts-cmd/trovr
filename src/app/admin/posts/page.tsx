import { prisma } from "@/lib/prisma";

export default async function AdminPostsPage() {
  const posts = await prisma.post.findMany({
    include: { user: true, _count: { select: { likes: true, comments: true } } },
    orderBy: { createdAt: "desc" },
    take: 100
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Community Posts ({posts.length})</h1>
      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="text-white/40 text-xs uppercase border-b border-white/10">
            <tr>
              <th className="px-4 py-3 text-left">User</th>
              <th className="px-4 py-3 text-left">Content</th>
              <th className="px-4 py-3 text-left">Likes</th>
              <th className="px-4 py-3 text-left">Comments</th>
              <th className="px-4 py-3 text-left">Date</th>
            </tr>
          </thead>
          <tbody>
            {posts.map(p => (
              <tr key={p.id} className="border-b border-white/5 hover:bg-white/5">
                <td className="px-4 py-3 text-white font-medium">{p.user.name}</td>
                <td className="px-4 py-3 text-white/60 max-w-xs truncate">{p.content || (p.imageUrl ? "[Image]" : p.videoUrl ? "[Video]" : "[Clip]")}</td>
                <td className="px-4 py-3 text-white">{p._count.likes}</td>
                <td className="px-4 py-3 text-white">{p._count.comments}</td>
                <td className="px-4 py-3 text-white/40">{new Date(p.createdAt).toLocaleDateString("en-IN")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
