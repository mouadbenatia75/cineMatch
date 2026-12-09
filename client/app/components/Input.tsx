"use client"

import { useState } from "react";
interface InputProps {
  inputTitle: string;
  onTitleChange: (value: string) => void;
}
export default function Input({ inputTitle, onTitleChange }: InputProps){

    return (
        <div className="w-full max-w-md">
            <input
                    type="text"
                    placeholder="Search for a movie..."
                    className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 shadow-sm transition-all placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:ring-zinc-400/20"
                    value={inputTitle}
                    onChange={(e) => onTitleChange(e.target.value)}
            />
        </div>
    )
}