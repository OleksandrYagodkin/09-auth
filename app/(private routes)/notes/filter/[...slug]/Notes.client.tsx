"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useDebouncedCallback } from "use-debounce";
import toast, { Toaster } from "react-hot-toast";

import Pagination from "@/components/Pagination/Pagination";
import SearchBox from "@/components/SearchBox/SearchBox";
import NoteList from "@/components/NoteList/NoteList";
import Loader from "@/components/Loader/Loader";

import { fetchNotes } from "@/lib/api/clientApi";

import css from "./NotesPage.module.css";

type Props = {
  tag: string;
};

export default function Notes({ tag }: Props) {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");

  const apiTag = tag === "all" ? undefined : tag;

  const debouncedSetSearchQuery = useDebouncedCallback((value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  }, 500);

  const { data, isError, isLoading } = useQuery({
    queryKey: ["notes", tag, searchQuery, currentPage],
    queryFn: () => fetchNotes(searchQuery, currentPage, apiTag),
    placeholderData: keepPreviousData,
  });

  const notes = data?.notes ?? [];
  const totalPages = data?.totalPages ?? 0;

  useEffect(() => {
    if (searchQuery && data && data.notes.length === 0) {
      toast.error("No notes found for your request.");
    }
  }, [data, searchQuery]);

  return (
    <>
      <Toaster />

      <div className={css.toolbar}>
        <SearchBox text={searchQuery} onSearch={debouncedSetSearchQuery} />

        <Link href="/notes/action/create" className={css.button}>
          Create note +
        </Link>
      </div>

      {totalPages > 1 && (
        <Pagination
          totalPages={totalPages}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
        />
      )}

      {isLoading && <Loader />}

      {isError && <p>Something went wrong.</p>}

      {data && notes.length > 0 && <NoteList notes={notes} />}
    </>
  );
}
