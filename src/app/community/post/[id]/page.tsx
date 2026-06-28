import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";

export default async function SinglePostPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const { id } = resolvedParams;
  const post = await prisma.post.findUnique({ where: { id } });
  if (!post) notFound();
  // Redirect to community feed anchored to this post
  redirect(`/community#post-${id}`);
}
