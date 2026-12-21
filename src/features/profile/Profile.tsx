"use client";
import { useSpendly } from "@/providers/Spendly";
import { useState } from "react";
export default function Profile() {
  const {
      data: { profile },
      logout,
      save,
    } = useSpendly(),
    [photo, set] = useState(profile.photo_url || ""),
    [status, msg] = useState(""),
    [busy, wait] = useState(false);
  return (
    <>
      <div className="row between">
        <h1>My profile</h1>
        <button className="red" onClick={logout}>
          Log out
        </button>
      </div>
      <section className="profile">
        <article>
          <div id="preview">
            <div
              className="circle"
              style={{
                backgroundImage: photo ? 'url("' + photo + '")' : undefined,
              }}
            >
              {!photo && profile.name[0]}
            </div>
          </div>
          <h2>{profile.name}</h2>
          <p>
            Member since{" "}
            {new Date(profile.created_at).toLocaleDateString("en-IN", {
              month: "long",
              year: "numeric",
            })}
          </p>
          <br />
          <label>
            Choose photo
            <input
              type="file"
              disabled={busy}
              accept="image/png,image/jpeg,image/webp"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                e.target.value = "";
                if (
                  file.size > 5242880 ||
                  !["image/png", "image/jpeg", "image/webp"].includes(file.type)
                )
                  return msg("Choose JPG, PNG or WebP up to 5 MB.");
                wait(true);
                try {
                  const img = await createImageBitmap(file),
                    c = document.createElement("canvas"),
                    w = Math.min(img.width, img.height);
                  c.width = c.height = 320;
                  c.getContext("2d")?.drawImage(
                    img,
                    (img.width - w) / 2,
                    (img.height - w) / 2,
                    w,
                    w,
                    0,
                    0,
                    320,
                    320,
                  );
                  img.close();
                  set(c.toDataURL("image/webp", 0.85));
                  msg("Save changes to apply the photo.");
                } catch {
                  msg("Invalid image.");
                } finally {
                  wait(false);
                }
              }}
            />
          </label>
          <button
            className="flat red"
            disabled={busy || !photo}
            onClick={() => set("")}
          >
            Remove photo
          </button>
        </article>
        <article>
          <h2>Personal details</h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget),
                name = String(form.get("name")).trim();
              if (!name) return msg("Enter your name.");
              wait(true);
              try {
                await save({
                  type: "profile",
                  previous: profile.photo_url,
                  profile: {
                    ...profile,
                    name,
                    phone: String(form.get("phone")),
                    city: String(form.get("city")),
                    photo_url: photo,
                  },
                });
                msg("Profile saved.");
              } catch (err) {
                msg(String(err));
              } finally {
                wait(false);
              }
            }}
          >
            <label>
              Full name
              <input
                required
                maxLength={100}
                name="name"
                defaultValue={profile.name}
              />
            </label>
            <label>
              Google email
              <input readOnly value={profile.email} />
            </label>
            <label>
              Phone
              <input
                type="tel"
                maxLength={20}
                name="phone"
                defaultValue={profile.phone || ""}
              />
            </label>
            <label>
              City
              <input
                name="city"
                maxLength={80}
                defaultValue={profile.city || ""}
              />
            </label>
            <p role="status">{status}</p>
            <button className="primary" disabled={busy}>
              Save changes
            </button>
          </form>
        </article>
      </section>
    </>
  );
}
