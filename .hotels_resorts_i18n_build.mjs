/**
 * Builds update_collection_items payloads for Hotels & Resorts (69160802c0498f45e109dd46).
 * Run: node .hotels_resorts_i18n_build.mjs fr 0   → print JSON for MCP (single action)
 * Locales: fr | de | es
 * Batch index 0..2 for 5+5+5 items
 */

import { de, es } from "./.hotels_resorts_de_es.mjs";

const COLLECTION_ID = "69160802c0498f45e109dd46";
const LOCALES = {
  fr: "69cfd6fdf4b86f15c4f85dc8",
  de: "69cfd6fdf4b86f15c4f85dc9",
  es: "69d77eaaa01d45d4cf6cba1b",
};

// --- Shared blocks (per property group), then unique description-new per room ---

const T = {
  fr: {
    mandarin: {
      location: "Mayfair, Londres",
      "distance-to-shops":
        "Le Mandarin Oriental Mayfair, situé sur Hanover Square, offre un accès immédiat aux meilleures adresses shopping de Londres : Bond Street, Regent Street et Oxford Street sont à 2 à 5 minutes à pied. Les boutiques de Mount Street sont également proches, au cœur du quartier luxueux de Mayfair.",
      "distance-to-downtown":
        "Le Mandarin Oriental Mayfair se trouve au cœur du West End londonien ; il constitue pratiquement le « centre-ville » lui-même.",
      "distance-to-restaurants-bars":
        "Le Mandarin Oriental Mayfair, sur Hanover Square, se situe au cœur du quartier gastronomique de Londres. Des dizaines de restaurants haut de gamme, tables étoilées Michelin et adresses exclusives sont à 5 à 10 minutes à pied, pour une expérience culinaire de classe mondiale à Mayfair.",
      "membership-advantages-gold": `<p>Accès au Mandarin Oriental Mayfair via le portefeuille mondial de résidences Santori.</p><p>Les membres Gold bénéficient de réservations assistées par le concierge, de tarifs préférentiels membres et d'un accès flexible à l'ensemble du portefeuille de résidences Santori.</p><ul><li>Jusqu'à 30 % de réduction sur les séjours du portefeuille de résidences Santori, sous réserve de disponibilité</li></ul>`,
      "membership-advantages-platinum": `<p>Accès prioritaire au Mandarin Oriental Mayfair.</p><p>Les membres Platinum bénéficient de tarifs préférentiels, d'un accompagnement concierge personnalisé et d'une plus grande flexibilité pour les séjours dans les résidences Santori et certains hôtels partenaires.</p><ul><li>Jusqu'à 40 % de réduction sur les séjours du portefeuille de résidences Santori, sous réserve de disponibilité</li><li>Les séjours peuvent être éligibles au programme Annual Platinum Week Benefit, sous réserve de disponibilité et de frais de surclassement applicables</li></ul>`,
      "membership-advantages-titanium": `<p>Accès fluide au Mandarin Oriental Mayfair dans le cadre du portefeuille mondial de résidences Santori, avec réservation prioritaire, flexibilité maximale et possibilité d'utiliser des nuits selon les destinations.</p><p>Les membres Titanium bénéficient d'une gestion concierge dédiée, de tarifs préférentiels et de l'accès à la Signature Collection Santori dans le monde entier.</p><ul><li>Séjours éligibles dans le cadre de l'utilisation des nuits Titanium, sous réserve de disponibilité</li><li>Jusqu'à 50 % de réduction sur les séjours supplémentaires du portefeuille de résidences Santori en dehors de l'utilisation des nuits Titanium, sous réserve de disponibilité</li></ul>`,
      desc: {
        hanover: `<p>Dans cette suite, des verts émeraude se mêlent à des moquettes moelleuses, à des tissus couleur café riche et à des appliques murales en verre de Murano en forme de feuilles, moulées dans différentes finitions bronze, or et verre gravé clair.</p><p>Le papier peint de Gournay peint à la main, inspiré des magnolias de la place Hanover voisine, complète la palette en tons sarcelle et vert profond. Cette suite comprend une chambre spacieuse avec dressing, un dégagement privatif, un salon d'appoint pour les invités et un salon/salle à manger pour quatre personnes avec kitchenette comprenant cave à vin et bar, pour des réceptions privées avec style.</p><p>Superficie moyenne : 95 m² / 1023 pi²</p>`,
        mayfair: `<p>Mariant subtilement couleurs et matières, cette suite exceptionnelle associe marbre rouge profond, moquettes crème, bronze et or, et tissus coordonnés, dans l'esprit de l'artisanat des hautes coutures du quartier. Le papier peint de Gournay peint à la main, inspiré des magnolias de Hanover Square, prolonge la palette dans des tons bordeaux.</p><p>Le vaste salon, la chambre avec dressing, la table à manger six couverts avec cuisine entièrement équipée (cave à vin et bar) et des salles de bains façon spa confèrent une élégance urbaine contemporaine. Un lustre sur mesure en feuilles de porcelaine suspendu au-dessus de la salle à manger souligne l'exclusivité du lieu.</p><p>Superficie moyenne : 141 m² / 1517 pi²</p>`,
      },
    },
    opus: {
      location: "Bergen, Norvège",
      "distance-to-shops":
        "Idéalement situé au cœur de Bergen, en Norvège, Opus XVI est un hôtel boutique qui place les hôtes à quelques pas des boutiques les plus charmantes, des créateurs et des monuments historiques. Son emplacement central permet d'atteindre rapidement des lieux comme Galleriet et Torgallmenningen.",
      "distance-to-downtown":
        "Opus XVI se trouve au cœur du centre-ville de Bergen, en Norvège. L'hôtel boutique de luxe est à distance de marche des principales attractions, dont le quai historique de Bryggen, le marché aux poissons et le funiculaire Fløibanen.",
      "distance-to-restaurants-bars":
        "Au cœur du centre-ville de Bergen, en Norvège, Opus XVI est un hôtel boutique de luxe à quelques minutes de marche des meilleurs restaurants et bars de la ville.",
      "membership-advantages-gold": `<p>Accès à Heimr Opus XVI via le portefeuille mondial de résidences Santori.</p><p>Les membres Gold bénéficient de réservations assistées par le concierge, de tarifs préférentiels membres et d'un accès flexible à l'ensemble du portefeuille de résidences Santori.</p><ul><li>Jusqu'à 30 % de réduction sur les séjours du portefeuille de résidences Santori, sous réserve de disponibilité</li></ul>`,
      "membership-advantages-platinum": `<p>Accès prioritaire à Heimr Opus XVI.</p><p>Les membres Platinum bénéficient de tarifs préférentiels, d'un accompagnement concierge personnalisé et d'une plus grande flexibilité pour les séjours dans les résidences Santori et certains hôtels partenaires.</p><ul><li>Jusqu'à 40 % de réduction sur les séjours du portefeuille de résidences Santori, sous réserve de disponibilité</li><li>Les séjours peuvent être éligibles au programme Annual Platinum Week Benefit, sous réserve de disponibilité et de frais de surclassement applicables</li></ul>`,
      "membership-advantages-titanium": `<p>Accès fluide à Heimr Opus XVI dans le cadre du portefeuille mondial de résidences Santori, avec réservation prioritaire, flexibilité maximale et possibilité d'utiliser des nuits selon les destinations.</p><p>Les membres Titanium bénéficient d'une gestion concierge dédiée, de tarifs préférentiels et de l'accès à la Signature Collection Santori dans le monde entier.</p><ul><li>Séjours éligibles dans le cadre de l'utilisation des nuits Titanium, sous réserve de disponibilité</li><li>Jusqu'à 50 % de réduction sur les séjours supplémentaires du portefeuille de résidences Santori en dehors de l'utilisation des nuits Titanium, sous réserve de disponibilité</li></ul>`,
      desc: {
        colonial: `<p>Nommée d'après le propriétaire du bâtiment, cette suite élégante et spacieuse offre des vues pittoresques sur Skostredet et Vågsallmenningen.</p><p>Le point fort est le salon d'angle lumineux avec coin salon et table à manger, pour une atmosphère chaleureuse. La suite comprend deux chambres séparées, idéale pour les longs séjours, les familles ou les besoins d'espace supplémentaire.</p><p>La chambre principale propose un lit king-size luxueux ; la seconde pièce comprend un bureau, une garde-robe et un canapé-lit pratique.</p><p>Superficie : 62 m²</p>`,
        holberg: `<p>Nommée d'après l'une des œuvres majeures d'Edvard Grieg, la suite Holberg est un refuge élégant et luxueux, avec de larges fenêtres d'angle sur Skostredet animé et le paisible Vågsallmenningen.</p><p>Cette suite offre un cadre raffiné, idéal pour les séjours loisirs ou affaires. Elle peut être reliée à une chambre Classic Petite pour former un ensemble deux chambres et deux salles de bains.</p><p>Des intérieurs pensés dans les moindres détails, des équipements haut de gamme et de belles vues sur la ville créent une expérience sophistiquée et mémorable.</p><p>Superficie : 44 m²</p>`,
        peer: `<p>Notre suite la plus grande et la plus emblématique, nommée d'après l'une des œuvres les plus célébrées d'Edvard Grieg. La suite Peer Gynt est un duplex spectaculaire mêlant design contemporain et détails classiques intemporels.</p><p>Un vaste salon avec coin salon et table à manger accueille la détente ou les repas privés. À l'étage, la chambre propose un lit à baldaquin king-size exceptionnel, un grand dressing et une salle de bains somptueuse.</p><p>Un lustre remarquable suspendu sous un plafond de cinq mètres de hauteur ajoute une touche grandiose. Avec vue sur Skostredet et Vågsallmenningen, cette suite offre une atmosphère raffinée et romantique, idéale pour les occasions spéciales et les lunes de miel.</p><p>Superficie de la suite : 69 m²</p>`,
      },
    },
    lodge: {
      location: "Cong, Irlande",
      "distance-to-shops":
        "Une sélection de boutiques se trouve dans le centre du village, à quelques minutes à pied de l'entrée de l'hôtel.",
      "distance-to-downtown":
        "The Lodge at Ashford Castle est directement attenant au village de Cong ; le centre du village est à quelques minutes à pied de l'entrée de l'hôtel.",
      "distance-to-restaurants-bars":
        "Plusieurs restaurants et bars se trouvent dans le centre du village, à quelques minutes à pied de l'entrée de l'hôtel.",
      "membership-advantages-gold": `<p>Accès à The Lodge at Ashford Castle via le portefeuille mondial de résidences Santori.</p><p>Les membres Gold bénéficient de réservations assistées par le concierge, de tarifs préférentiels membres et d'un accès flexible à l'ensemble du portefeuille de résidences Santori.</p><ul><li>Jusqu'à 30 % de réduction sur les séjours du portefeuille de résidences Santori, sous réserve de disponibilité</li></ul>`,
      "membership-advantages-platinum": `<p>Accès prioritaire à The Lodge at Ashford Castle.</p><p>Les membres Platinum bénéficient de tarifs préférentiels, d'un accompagnement concierge personnalisé et d'une plus grande flexibilité pour les séjours dans les résidences Santori et certains hôtels partenaires.</p><ul><li>Jusqu'à 40 % de réduction sur les séjours du portefeuille de résidences Santori, sous réserve de disponibilité</li><li>Les séjours peuvent être éligibles au programme Annual Platinum Week Benefit, sous réserve de disponibilité et de frais de surclassement applicables</li></ul>`,
      "membership-advantages-titanium": `<p>Accès fluide à The Lodge at Ashford Castle dans le cadre du portefeuille mondial de résidences Santori, avec réservation prioritaire, flexibilité maximale et possibilité d'utiliser des nuits selon les destinations.</p><p>Les membres Titanium bénéficient d'une gestion concierge dédiée, de tarifs préférentiels et de l'accès à la Signature Collection Santori dans le monde entier.</p><ul><li>Séjours éligibles dans le cadre de l'utilisation des nuits Titanium, sous réserve de disponibilité</li><li>Jusqu'à 50 % de réduction sur les séjours supplémentaires du portefeuille de résidences Santori en dehors de l'utilisation des nuits Titanium, sous réserve de disponibilité</li></ul>`,
      desc: {
        duplex: `<p>Répartie sur deux niveaux, les Duplex Suites offrent espace et confort supplémentaires. Le salon au rez-de-chaussée comprend un canapé, une cheminée contemporaine et une grande télé LCD multi-chaînes avec lecteur DVD.</p><p>Des portes-fenêtres donnent sur votre terrasse privée. À l'étage, une belle chambre avec salle de bains attenante équipée d'une douche à effet pluie XXL. Les Duplex Suites peuvent accueillir confortablement une famille de deux adultes et un enfant, ou être reliées à une Deluxe Room adjacente pour former une suite deux chambres.</p><p>Construit à l'origine en 1865 pour l'intendant du domaine du château Ashford vieux de 800 ans, The Lodge at Ashford Castle fait partie de The Red Carnation Hotel Collection. Les fenêtres encadrent le calme Lough Corrib, l'un des plus grands lacs d'Irlande, avec les collines du Connemara en arrière-plan. The Lodge allie charme de maison de campagne, gastronomie au Wilde's Restaurant et activités exceptionnelles sur le domaine. Une destination d'exception pour les mariages, entre hospitalité irlandaise chaleureuse et modernité.</p>`,
        lake: `<p>Les Lake View Suites sont les chambres les plus spectaculaires du Lodge, avec vue panoramique sur le Lough Corrib : profitez de l'air pur depuis votre terrasse privée au rez-de-chaussée ou depuis le balcon privé à l'étage.</p><p>Chaque suite est unique, avec mobilier sur mesure axé sur le confort, l'espace, le design contemporain et une décoration marquante. Toutes les salles de bains disposent d'une baignoire relaxante et d'une douche.</p><p>Construit à l'origine en 1865 pour l'intendant du domaine du château Ashford vieux de 800 ans, The Lodge at Ashford Castle fait partie de The Red Carnation Hotel Collection. Les fenêtres encadrent le calme Lough Corrib, l'un des plus grands lacs d'Irlande, avec les collines du Connemara en arrière-plan. The Lodge allie charme de maison de campagne, gastronomie au Wilde's Restaurant et activités exceptionnelles sur le domaine. Une destination d'exception pour les mariages, entre hospitalité irlandaise chaleureuse et modernité.</p>`,
      },
    },
    londoner: {
      location: "Leicester Square, Londres",
      type: "ville",
      "distance-to-shops":
        "Situé sur Leicester Square, The Londoner se trouve au cœur du West End : les boutiques sont à portée immédiate, avec les théâtres, restaurants et animations à proximité, et Covent Garden ou Soho à quelques minutes pour une offre retail variée, du grand magasin aux boutiques designer.",
      "distance-to-downtown":
        "The Londoner occupe Leicester Square, au cœur absolu du West End londonien : théâtres, shopping et attractions comme Covent Garden, Piccadilly Circus et Trafalgar Square sont à deux pas.",
      "distance-to-restaurants-bars":
        "Au centre de Leicester Square, The Londoner est entouré d'innombrables restaurants et bars accessibles à pied, au cœur du quartier des théâtres, près de Covent Garden, Soho et Piccadilly Circus.",
      "membership-advantages-gold": `<p>Accès à The Londoner via le portefeuille mondial de résidences Santori.</p><p>Les membres Gold bénéficient de réservations assistées par le concierge, de tarifs préférentiels membres et d'un accès flexible à l'ensemble du portefeuille de résidences Santori.</p><ul><li>Jusqu'à 30 % de réduction sur les séjours du portefeuille de résidences Santori, sous réserve de disponibilité</li></ul>`,
      "membership-advantages-platinum": `<p>Accès prioritaire à The Londoner.</p><p>Les membres Platinum bénéficient de tarifs préférentiels, d'un accompagnement concierge personnalisé et d'une plus grande flexibilité pour les séjours dans les résidences Santori et certains hôtels partenaires.</p><ul><li>Jusqu'à 40 % de réduction sur les séjours du portefeuille de résidences Santori, sous réserve de disponibilité</li><li>Les séjours peuvent être éligibles au programme Annual Platinum Week Benefit, sous réserve de disponibilité et de frais de surclassement applicables</li></ul>`,
      "membership-advantages-titanium": `<p>Accès fluide à The Londoner dans le cadre du portefeuille mondial de résidences Santori, avec réservation prioritaire, flexibilité maximale et possibilité d'utiliser des nuits selon les destinations.</p><p>Les membres Titanium bénéficient d'une gestion concierge dédiée, de tarifs préférentiels et de l'accès à la Signature Collection Santori dans le monde entier.</p><ul><li>Séjours éligibles dans le cadre de l'utilisation des nuits Titanium, sous réserve de disponibilité</li><li>Jusqu'à 50 % de réduction sur les séjours supplémentaires du portefeuille de résidences Santori en dehors de l'utilisation des nuits Titanium, sous réserve de disponibilité</li></ul>`,
      desc: {
        deluxeKing: `<p>The Londoner est un « super boutique hôtel » 5 étoiles sur Leicester Square : expérience urbaine grandiose et intime avec 350 chambres/suites, plusieurs restaurants/bars (dont un rooftop), le club réservé aux clients The Residence (dont un salon whisky), un espace bien-être (piscine, salle de sport, spa), des salles de projection et des espaces événementiels. Signé Yabu Pushelberg, il marie luxe et service boutique, intérieurs élégants, vues panoramiques et accès exclusif au club pour boissons et encas tout au long de la journée.</p><p>Design sur mesure par Yabu Pushelberg, accès à The Residence, The Retreat, The Courtyard et expériences sélectionnées.</p><p>Superficie moyenne chambre King Deluxe — 29 m² / 312 pi²</p>`,
        king: `<p>The Londoner est un « super boutique hôtel » 5 étoiles sur Leicester Square : expérience urbaine grandiose et intime avec 350 chambres/suites, plusieurs restaurants/bars (dont un rooftop), le club réservé aux clients The Residence (dont un salon whisky), un espace bien-être (piscine, salle de sport, spa), des salles de projection et des espaces événementiels. Signé Yabu Pushelberg, il marie luxe et service boutique, intérieurs élégants, vues panoramiques et accès exclusif au club pour boissons et encas tout au long de la journée.</p><p>Design sur mesure par Yabu Pushelberg, accès à The Residence, The Retreat, The Courtyard et expériences sélectionnées.</p><p>Superficie moyenne chambre King — 24 m² / 258 pi²</p>`,
      },
    },
    mayfair: {
      location: "Mayfair, Londres",
      type: "ville",
      "distance-to-shops":
        "The Mayfair Hotel offre un accès immédiat au shopping mondial, à quelques minutes de Bond Street (Cartier, Tiffany & Co., De Beers) et des grands magasins Fenwick, Liberty et Harrods. Son emplacement à Mayfair place les hôtes à deux pas des boutiques de luxe et de Mount Street, avec Hyde Park à proximité.",
      "distance-to-downtown":
        "The Mayfair Hotel se situe dans le prestigieux quartier de Mayfair, au centre de Londres : Piccadilly Circus, Buckingham Palace et les théâtres du West End sont à courte distance de marche.",
      "distance-to-restaurants-bars":
        "Dans le quartier de Mayfair, sur Stratton Street près de Green Park, The Mayfair Hotel donne accès à de nombreux restaurants et bars à distance de marche (souvent à quelques pas) à Mayfair, Piccadilly et Bond Street, avec Buckingham Palace tout proche.",
      "membership-advantages-gold": `<p>Accès à The Mayfair via le portefeuille mondial de résidences Santori.</p><p>Les membres Gold bénéficient de réservations assistées par le concierge, de tarifs préférentiels membres et d'un accès flexible à l'ensemble du portefeuille de résidences Santori.</p><ul><li>Jusqu'à 30 % de réduction sur les séjours du portefeuille de résidences Santori, sous réserve de disponibilité</li></ul>`,
      "membership-advantages-platinum": `<p>Accès prioritaire à The Mayfair.</p><p>Les membres Platinum bénéficient de tarifs préférentiels, d'un accompagnement concierge personnalisé et d'une plus grande flexibilité pour les séjours dans les résidences Santori et certains hôtels partenaires.</p><ul><li>Jusqu'à 40 % de réduction sur les séjours du portefeuille de résidences Santori, sous réserve de disponibilité</li><li>Les séjours peuvent être éligibles au programme Annual Platinum Week Benefit, sous réserve de disponibilité et de frais de surclassement applicables</li></ul>`,
      "membership-advantages-titanium": `<p>Accès fluide à The Mayfair dans le cadre du portefeuille mondial de résidences Santori, avec réservation prioritaire, flexibilité maximale et possibilité d'utiliser des nuits selon les destinations.</p><p>Les membres Titanium bénéficient d'une gestion concierge dédiée, de tarifs préférentiels et de l'accès à la Signature Collection Santori dans le monde entier.</p><ul><li>Séjours éligibles dans le cadre de l'utilisation des nuits Titanium, sous réserve de disponibilité</li><li>Jusqu'à 50 % de réduction sur les séjours supplémentaires du portefeuille de résidences Santori en dehors de l'utilisation des nuits Titanium, sous réserve de disponibilité</li></ul>`,
      desc: {
        deluxe: `<p>Où le luxe moderne rencontre le patrimoine : The Mayfair Hotel se situe dans l'un des quartiers les plus charmants de Londres. Berkeley Square, le shopping exclusif de Bond Street, les parcs royaux et la vie nocturne de Soho. Bienvenue dans une icône de Mayfair réinventée.</p><p>Chaque chambre allie décoration contemporaine, matelas Vispring fabriqués au Royaume-Uni, oreillers en duvet d'oie et literie en coton égyptien 350 fils. Les vastes salles de bains en marbre italien disposent de douches à jet et d'articles de toilette haut de gamme ; téléviseurs Samsung 300 chaînes et Wi-Fi haut débit gratuit pour le divertissement.</p><p>Chambre Deluxe King moyenne — 29 m² / 313 pi²</p>`,
        premium: `<p>Où le luxe moderne rencontre le patrimoine : The Mayfair Hotel se situe dans l'un des quartiers les plus charmants de Londres. Berkeley Square, le shopping exclusif de Bond Street, les parcs royaux et la vie nocturne de Soho. Bienvenue dans une icône de Mayfair réinventée.</p><p>Chaque chambre allie décoration contemporaine, matelas Vispring fabriqués au Royaume-Uni, oreillers en duvet d'oie et literie en coton égyptien 350 fils. Les vastes salles de bains en marbre italien disposent de douches à jet et d'articles de toilette haut de gamme ; téléviseurs Samsung 300 chaînes et Wi-Fi haut débit gratuit pour le divertissement.</p><p>Chambre Premium King moyenne — 36 m² / 378 pi²</p>`,
        superior: `<p>Où le luxe moderne rencontre le patrimoine : The Mayfair Hotel se situe dans l'un des quartiers les plus charmants de Londres. Berkeley Square, le shopping exclusif de Bond Street, les parcs royaux et la vie nocturne de Soho. Bienvenue dans une icône de Mayfair réinventée.</p><p>Chaque chambre allie décoration contemporaine, matelas Vispring fabriqués au Royaume-Uni, oreillers en duvet d'oie et literie en coton égyptien 350 fils. Les vastes salles de bains en marbre italien disposent de douches à jet et d'articles de toilette haut de gamme ; téléviseurs Samsung 300 chaînes et Wi-Fi haut débit gratuit pour le divertissement.</p><p>Chambre Superior King moyenne — 24 m² / 259 pi²</p>`,
      },
    },
    oyster: {
      location: "Umhlanga, Afrique du Sud",
      "distance-to-shops":
        "The Oyster Box est idéalement situé à environ cinq minutes de marche (400 à 500 m) du centre-ville d'Umhlanga, avec boutiques de charme et attractions locales.",
      "distance-to-downtown":
        "The Oyster Box se trouve à moins de cinq minutes à pied (environ 400 à 500 m) du centre-ville d'Umhlanga.",
      "distance-to-restaurants-bars":
        "À 400 à 500 m du centre-ville d'Umhlanga, The Oyster Box offre un accès facile à une sélection animée de restaurants, le tout à environ cinq minutes à pied.",
      "distance-to-beach":
        "Front de mer, environ 1 minute à pied de la plage d'Umhlanga",
      "membership-advantages-gold": `<p>Accès à The Oyster Box Hotel via le portefeuille mondial de résidences Santori.</p><p>Les membres Gold bénéficient de réservations assistées par le concierge, de tarifs préférentiels membres et d'un accès flexible à l'ensemble du portefeuille de résidences Santori.</p><ul><li>Jusqu'à 30 % de réduction sur les séjours du portefeuille de résidences Santori, sous réserve de disponibilité</li></ul>`,
      "membership-advantages-platinum": `<p>Accès prioritaire à The Oyster Box Hotel.</p><p>Les membres Platinum bénéficient de tarifs préférentiels, d'un accompagnement concierge personnalisé et d'une plus grande flexibilité pour les séjours dans les résidences Santori et certains hôtels partenaires.</p><ul><li>Jusqu'à 40 % de réduction sur les séjours du portefeuille de résidences Santori, sous réserve de disponibilité</li><li>Les séjours peuvent être éligibles au programme Annual Platinum Week Benefit, sous réserve de disponibilité et de frais de surclassement applicables</li></ul>`,
      "membership-advantages-titanium": `<p>Accès fluide à The Oyster Box Hotel dans le cadre du portefeuille mondial de résidences Santori, avec réservation prioritaire, flexibilité maximale et possibilité d'utiliser des nuits selon les destinations.</p><p>Les membres Titanium bénéficient d'une gestion concierge dédiée, de tarifs préférentiels et de l'accès à la Signature Collection Santori dans le monde entier.</p><ul><li>Séjours éligibles dans le cadre de l'utilisation des nuits Titanium, sous réserve de disponibilité</li><li>Jusqu'à 50 % de réduction sur les séjours supplémentaires du portefeuille de résidences Santori en dehors de l'utilisation des nuits Titanium, sous réserve de disponibilité</li></ul>`,
      desc: {
        deluxe: `<p>Les suites Deluxe Sea Facing très prisées disposent chacune d'une piscine à débordement privée et d'une terrasse spacieuse ouvrant sur les vastes pelouses de l'hôtel. Individuellement décorées, avec chambre séparée et salon, elles conviennent aux séjours prolongés.</p><p>Sur un site majestueux en front de mer à Umhlanga, province du KwaZulu-Natal, The Oyster Box est l'un des hôtels les plus célébrés d'Afrique du Sud, réputé pour ses vues côtières, son luxe discret et son hospitalité légendaire.</p><p>Superficie moyenne : 78 m² / 839 pi²</p>`,
        junior: `<p>Ces belles chambres face à la mer sont au niveau inférieur et donnent sur la pelouse. Chaque chambre comprend un lit king à baldaquin et une salle de bains avec douche et simple vasque.</p><p>Sur un site majestueux en front de mer à Umhlanga, province du KwaZulu-Natal, The Oyster Box est l'un des hôtels les plus célébrés d'Afrique du Sud, réputé pour ses vues côtières, son luxe discret et son hospitalité légendaire.</p><p>Superficie moyenne : 36 m² / 387 pi²</p>`,
        luxury: `<p>Idéales pour les voyageurs d'affaires ou de loisirs, nos Luxury Sea Facing Rooms offrent un balcon privé avec vue sur le phare emblématique d'Umhlanga et la côte du KwaZulu-Natal. Chaque chambre comprend une salle de bains spacieuse avec double vasque et douche séparée.</p><p>Sur un site majestueux en front de mer à Umhlanga, province du KwaZulu-Natal, The Oyster Box est l'un des hôtels les plus célébrés d'Afrique du Sud, réputé pour ses vues côtières, son luxe discret et son hospitalité légendaire.</p><p>Superficie moyenne : 31 m² / 333 pi²</p>`,
      },
    },
  },
  de,
  es,
};

// Item definitions: id -> builder key
const ITEMS = [
  { id: "69c596dfaf398c6875734cd6", g: "mandarin", d: "hanover" },
  { id: "69c5a11e257acea72bacba83", g: "mandarin", d: "mayfair" },
  { id: "69d6ad3936d3b4518bf83e17", g: "opus", d: "colonial" },
  { id: "69d6b2aff1cd15bce5a7c728", g: "opus", d: "holberg" },
  { id: "69d6942e5180087d61837c34", g: "opus", d: "peer" },
  { id: "69c5858945765dd2ce54aee8", g: "lodge", d: "duplex" },
  { id: "69c590fc224bc56b45f85467", g: "lodge", d: "lake" },
  { id: "69aadc54f6f3a8236f6e6dd9", g: "londoner", d: "deluxeKing" },
  { id: "69aadc532de98ce37934d9d4", g: "londoner", d: "king" },
  { id: "69aadc54999c37cf509e6ce0", g: "mayfair", d: "deluxe" },
  { id: "69aadc53035d95e78a627f3b", g: "mayfair", d: "premium" },
  { id: "69aadc54f3db3abeb9fd4bd3", g: "mayfair", d: "superior" },
  { id: "69c5731218e8f51a788f24cf", g: "oyster", d: "deluxe" },
  { id: "69c57b9ee5870ac1885911a1", g: "oyster", d: "junior" },
  { id: "69c57f333035da6ff9a4e8b8", g: "oyster", d: "luxury" },
];

function buildFieldData(locale, item) {
  const L = T[locale];
  if (!L) throw new Error("Missing locale " + locale);
  const grp = L[item.g];
  const desc = grp.desc[item.d];
  const base = {
    "description-new": desc,
    "distance-to-shops": grp["distance-to-shops"],
    "distance-to-downtown": grp["distance-to-downtown"],
    "distance-to-restaurants-bars": grp["distance-to-restaurants-bars"],
    location: grp.location,
    "membership-advantages-gold": grp["membership-advantages-gold"],
    "membership-advantages-platinum": grp["membership-advantages-platinum"],
    "membership-advantages-titanium": grp["membership-advantages-titanium"],
  };
  if (grp["distance-to-beach"]) base["distance-to-beach"] = grp["distance-to-beach"];
  if (grp.type) base.type = grp.type;
  return base;
}

function batchItems(locale, batchIndex) {
  const cms = LOCALES[locale];
  const chunk = 5;
  const start = batchIndex * chunk;
  const slice = ITEMS.slice(start, start + chunk);
  return slice.map((item) => ({
    id: item.id,
    cmsLocaleId: cms,
    fieldData: buildFieldData(locale, item),
  }));
}

const locale = process.argv[2] || "fr";
const bi = parseInt(process.argv[3] || "0", 10);
const items = batchItems(locale, bi);
if (items.length === 0) {
  console.log("[]");
  process.exit(0);
}
console.log(JSON.stringify(items, null, 0));
