"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LuTrash2, LuSend } from "react-icons/lu";
import dayjs from "dayjs";
import { deleteUserProfile } from "@/actions/actions";
import { isValidPicsumPhotoUrl, PICSUM_PHOTO_PLACEHOLDER } from "@/utils/helper";
import { UserProfileType } from "@/types/user.interface";
import Tiptap from "@/components/Tiptap";
import Button from "@/components//Button";

interface UserProfileFormProps {
    id?: string;
    userData?: UserProfileType;
    action: (formData: FormData, id: string) => Promise<void>;
}

export default function UserProfileForm({
    id,
    userData,
    action,
}: Readonly<UserProfileFormProps>) {
    const pathname = usePathname();
    const router = useRouter();
    const [richTextContent, setRichTextContent] = useState(userData?.richText || "");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [error, setError] = useState("");

    const deleteUserProfileHandler = async (id: string) => {
        setIsDeleting(true);

        try {
            await deleteUserProfile(id);
            setIsDeleting(false);
        } catch (error) {
            console.error("Submission failed:", error);
        } finally {
            router.push("/users");
        }
    };

    const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        const form = e.currentTarget;
        const photo = (form.elements.namedItem("photo") as HTMLInputElement).value.trim();
        if (!isValidPicsumPhotoUrl(photo)) {
            setError("Photo URL must start with https://fastly.picsum.photos/id");
            return;
        }

        const plainText = richTextContent.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
        if (!plainText) {
            setError("Please fill in the description.");
            return;
        }

        setIsSubmitting(true);
        const formData = new FormData(form);
        formData.append("richText", richTextContent);

        try {
            await action(formData, id!);
            router.push("/users");
        } catch (err) {
            console.error("Submission failed:", err);
            setError(err instanceof Error ? err.message : "Submission failed.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form
            onSubmit={handleFormSubmit}
            encType="multipart/form-data"
            className="flex flex-col mt-14 text-sm"
        >
            <div className="flex flex-col sm:flex-row gap-6 mb-14">
                <div className="flex flex-col gap-6 sm:w-1/2">
                    <label className="flex flex-col gap-2 uppercase">
                        <span>First name <span className="text-red">*</span></span>
                        <input
                            name="firstName"
                            type="text"
                            required
                            className="border-2 rounded-md p-2"
                            defaultValue={userData?.firstName || ""}
                        />
                    </label>
                    <label className="flex flex-col gap-2 uppercase">
                        <span>Last name <span className="text-red">*</span></span>
                        <input
                            name="lastName"
                            type="text"
                            required
                            className="border-2 rounded-md p-2"
                            defaultValue={userData?.lastName || ""}
                        />
                    </label>
                    <label className="flex flex-col gap-2 uppercase">
                        <span>Birth date <span className="text-red">*</span></span>
                        <input
                            name="birthDate"
                            type="date"
                            required
                            defaultValue={
                                userData?.birthDate
                                    ? dayjs(userData.birthDate).format("YYYY-MM-DD")
                                    : ""
                            }
                            max={dayjs().format("YYYY-MM-DD")}
                            className="border-2 rounded-md p-2 md:max-w-[240px]"
                        />
                    </label>
                    <label className="flex flex-col gap-2 uppercase">
                        <span>Photo URL <span className="text-red">*</span></span>
                        <input
                            name="photo"
                            type="url"
                            required
                            placeholder={PICSUM_PHOTO_PLACEHOLDER}
                            pattern="https://fastly\.picsum\.photos/id.*"
                            title="URL must start with https://fastly.picsum.photos/id"
                            className="border-2 rounded-md p-2"
                            defaultValue={userData?.photo || ""}
                        />
                        <span className="text-sm flex gap-1 lowercase">
                            Use a direct image URL, e.g. from
                            <Link
                                href="https://picsum.photos/images"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-md text-primary font-bold uppercase hover:underline"
                            >
                                here
                            </Link>
                        </span>
                        {userData?.photo && (
                            // User-provided URLs can be any host; next/image would crash on unknown ones.
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                className="w-full h-auto object-cover overflow-hidden"
                                src={userData.photo}
                                alt={`${userData.firstName} ${userData.lastName}`}
                            />
                        )}
                    </label>
                </div>
                <label className="flex flex-col gap-2 sm:w-1/2 h-fit tiptap">
                    <span>Description <span className="text-red">*</span></span>
                    <Tiptap
                        description={userData?.richText || ""}
                        onChange={setRichTextContent}
                    />
                </label>
            </div>
            {error && <p className="text-red mb-4">{error}</p>}
            <div className="flex flex-wrap gap-3 justify-between w-full">
                {pathname !== "/users/new-user" && (
                    <Button
                        customClass="flex justify-center gap-3 p-3 sm:py-4 sm:px-8 w-full sm:w-fit rounded-md bg-red text-white hover:bg-red-hover disabled:bg-gray-200 disabled:text-black uppercase"
                        onClick={() => deleteUserProfileHandler(id!)}
                        disabled={isDeleting}
                        label={isDeleting ? (
                            "Deleting..."
                        ) : (
                            <>
                                <LuTrash2 size={20} />
                                Delete profile
                            </>
                        )}
                    />
                )}
                <Button
                    type="submit"
                    customClass="flex justify-center gap-3 p-3 sm:py-4 sm:px-8 w-full sm:w-fit mr-0 ml-auto rounded-md bg-primary text-white hover:bg-primary-hover disabled:bg-gray-200 disabled:text-black uppercase"
                    disabled={isSubmitting}
                    label={isSubmitting ? (
                        "Sending data..."
                    ) : (
                        <>
                            <LuSend size={19} />
                            {pathname === "/users/new-user" ? "Save profile" : "Update profile"}
                        </>
                    )}
                />
            </div>
        </form>
    );
}
