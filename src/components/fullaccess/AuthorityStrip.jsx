import React from "react";

const WANTED = ["MAYO", "YADAM", "Barbi Rucci", "maz", "Yil C", "Zcruz"];

const key = (name) => String(name || "").trim().toLowerCase();

/** Franja de autoridad: años de experiencia y caras de los artistas actuales. */
export default function AuthorityStrip({ artists = [] }) {
  const pool = artists.filter((artist) => key(artist.name) !== "santiago weber");
  const picked = WANTED.map((name) => pool.find((artist) => key(artist.name) === key(name))).filter(
    Boolean
  );
  const list = picked.length ? picked : pool.slice(0, 6);

  return (
    <div className="fa-auth">
      <p className="fa-auth__stats">+7 años de experiencia · +100 artistas desarrollados</p>

      {list.length ? (
        <div className="fa-auth__avatars">
          {list.map((artist) =>
            artist.image_url ? (
              <img
                key={artist.id || artist.name}
                className="fa-auth__avatar"
                src={artist.image_url}
                alt={artist.name}
                loading="eager"
                decoding="async"
              />
            ) : (
              <span className="fa-auth__avatar fa-auth__avatar--text" key={artist.id || artist.name}>
                {String(artist.name || "").slice(0, 2).toUpperCase()}
              </span>
            )
          )}
        </div>
      ) : null}

      <p className="fa-auth__note">Artistas que han confiado en nosotros</p>
    </div>
  );
}