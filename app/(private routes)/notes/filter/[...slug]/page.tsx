import React from "react";
import Notes from "./Notes.client";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import type { Metadata } from "next";
import { fetchNotes } from "@/lib/api/api";

interface NotesPageProps {
  params: Promise<{ slug: string[] }>;
}

export async function generateMetadata({
  params,
}: NotesPageProps): Promise<Metadata> {
  const { slug } = await params;
  const currentTag = slug?.[0];
  const tagLabel = currentTag === "all" ? "all" : currentTag;

  return {
    title: `${tagLabel} Notes`,
    description: `Перегляньте нотатки, відфільтровані за ${tagLabel}`,
    openGraph: {
      title: `${tagLabel} Notes`,
      description: `Перегляньте нотатки, відфільтровані за ${tagLabel}`,
      url: `https://08-zustand-i4kg.vercel.app/notes/filter/${slug.join("/")}`,
      images: [
        {
          url: "https://ac.goit.global/fullstack/react/notehub-og-meta.jpg",
          width: 1200,
          height: 630,
        },
      ],
    },
  };
}

const NotesPage = async ({ params }: NotesPageProps) => {
  const { slug } = await params;
  const currentTag = slug?.[0];
  const tag = currentTag === "all" ? undefined : currentTag;

  const queryClient = new QueryClient();
  const query = "";
  const currentPage = 1;

  await queryClient.prefetchQuery({
    queryKey: ["notes", query, currentPage, tag],
    queryFn: () => fetchNotes(query, currentPage, tag),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Notes tag={tag} />
    </HydrationBoundary>
  );
};

export default NotesPage;
