-- Catálogo de especies, generado por backend/scripts/make_species_migration.py
-- a partir de backend/scripts/species_catalog.csv.
-- Nombres científicos: WoRMS (https://www.marinespecies.org, CC BY) e iNaturalist.
-- Se puede correr más de una vez sin duplicar filas.

-- Corrección de la semilla: "Jaiba marmola" tenía el nombre científico de la jaiba peluda.
update public.species
   set scientific_name = 'Metacarcinus edwardsii'
 where common_name = 'Jaiba marmola'
   and scientific_name = 'Cancer setosus'
   and source_id is null;

drop table if exists catalogo_tmp;
create temporary table catalogo_tmp (
  categoria text,
  nombre_cientifico text,
  nombre_comun text,
  aliases text[],
  source text,
  source_id text
);

insert into catalogo_tmp (categoria, nombre_cientifico, nombre_comun, aliases, source, source_id) values
  ('ave', 'Pelecanus thagus', 'Pelícano peruano', '{}'::text[], 'inaturalist', '4325'),
  ('ave', 'Sula variegata', 'Piquero', array['Piquero peruano']::text[], 'inaturalist', '3796'),
  ('ave', 'Leucocarbo bougainvilliorum', 'Guanay', array['Phalacrocorax bougainvillii']::text[], 'inaturalist', '1580339'),
  ('ave', 'Nannopterum brasilianum', 'Yeco', array['Corúa Neotropical', 'Phalacrocorax brasilianus']::text[], 'inaturalist', '1289601'),
  ('ave', 'Poikilocarbo gaimardi', 'Lile', array['Phalacrocorax gaimardi']::text[], 'inaturalist', '1289608'),
  ('ave', 'Leucophaeus modestus', 'Gaviota garuma', array['Gaviota Gris']::text[], 'inaturalist', '144513'),
  ('ave', 'Larus dominicanus', 'Gaviota dominicana', array['Gaviota Meridional']::text[], 'inaturalist', '4388'),
  ('ave', 'Larus belcheri', 'Gaviota peruana', '{}'::text[], 'inaturalist', '4371'),
  ('ave', 'Leucophaeus pipixcan', 'Gaviota de Franklin', '{}'::text[], 'inaturalist', '144515'),
  ('ave', 'Sterna hirundinacea', 'Gaviotín sudamericano', '{}'::text[], 'inaturalist', '4454'),
  ('ave', 'Thalasseus elegans', 'Gaviotín elegante', array['Charrán elegante']::text[], 'inaturalist', '144542'),
  ('ave', 'Larosterna inca', 'Gaviotín monja', '{}'::text[], 'inaturalist', '4551'),
  ('ave', 'Rynchops niger', 'Rayador', array['Rayador americano']::text[], 'inaturalist', '4496'),
  ('ave', 'Spheniscus humboldti', 'Pingüino de Humboldt', '{}'::text[], 'inaturalist', '3814'),
  ('ave', 'Haematopus palliatus', 'Pilpilén', array['Ostrero Americano']::text[], 'inaturalist', '4840'),
  ('ave', 'Haematopus ater', 'Pilpilén negro', array['Ostrero negro']::text[], 'inaturalist', '4852'),
  ('ave', 'Arenaria interpres', 'Vuelvepiedras', array['Vuelvepiedras Rojizo']::text[], 'inaturalist', '3938'),
  ('ave', 'Calidris alba', 'Playero blanco', '{}'::text[], 'inaturalist', '3849'),
  ('ave', 'Numenius phaeopus', 'Zarapito', array['Zarapito trinador euroasiático']::text[], 'inaturalist', '3901'),
  ('ave', 'Egretta thula', 'Garza chica', array['Garza dedos dorados']::text[], 'inaturalist', '4940'),
  ('ave', 'Ardea alba', 'Garza grande', array['Garza blanca']::text[], 'inaturalist', '144455'),
  ('ave', 'Nycticorax nycticorax', 'Huairavo', array['Garza Nocturna Corona Negra']::text[], 'inaturalist', '4981'),
  ('ave', 'Himantopus mexicanus', 'Perrito', array['Monjita Americana']::text[], 'inaturalist', '4836'),
  ('ave', 'Phoenicopterus chilensis', 'Flamenco chileno', '{}'::text[], 'inaturalist', '4258'),
  ('ave', 'Cathartes aura', 'Jote de cabeza colorada', array['Zopilote aura']::text[], 'inaturalist', '4756'),
  ('ave', 'Coragyps atratus', 'Jote de cabeza negra', array['Zopilote común']::text[], 'inaturalist', '4765'),
  ('ave', 'Cinclodes nigrofumosus', 'Churrete costero', '{}'::text[], 'inaturalist', '11377'),
  ('ave', 'Ardenna grisea', 'Fardela negra', array['Pardela gris']::text[], 'inaturalist', '502899'),
  ('ave', 'Oceanites gracilis', 'Golondrina de mar chica', '{}'::text[], 'inaturalist', '4149'),
  ('ave', 'Pelecanoides garnotii', 'Yunco', '{}'::text[], 'inaturalist', '4127'),
  ('ave', 'Thalassarche melanophris', 'Albatros de ceja negra', array['Albatros ceja negra']::text[], 'inaturalist', '144433'),
  ('mamifero_marino', 'Otaria byronia', 'Lobo marino común', array['Lobo marino de un pelo', 'Otaria flavescens']::text[], 'worms', '344630'),
  ('mamifero_marino', 'Arctocephalus australis', 'Lobo fino austral', array['Oso Marino Austral']::text[], 'worms', '231435'),
  ('mamifero_marino', 'Lutra felina', 'Chungungo', array['Lontra felina']::text[], 'worms', '477316'),
  ('mamifero_marino', 'Tursiops truncatus', 'Delfín nariz de botella', array['Delfín mular']::text[], 'worms', '137111'),
  ('mamifero_marino', 'Delphinus delphis', 'Delfín común', '{}'::text[], 'worms', '137094'),
  ('mamifero_marino', 'Lagenorhynchus obscurus', 'Delfín oscuro', array['Delfín de Fitzroy', 'Aethalodelphis obscurus']::text[], 'worms', '231434'),
  ('mamifero_marino', 'Grampus griseus', 'Delfín de Risso', '{}'::text[], 'worms', '137098'),
  ('mamifero_marino', 'Phocoena spinipinnis', 'Marsopa espinosa', '{}'::text[], 'worms', '343898'),
  ('mamifero_marino', 'Globicephala macrorhynchus', 'Calderón de aleta corta', array['Ballena piloto']::text[], 'worms', '137096'),
  ('mamifero_marino', 'Orcinus orca', 'Orca', '{}'::text[], 'worms', '137102'),
  ('mamifero_marino', 'Physeter macrocephalus', 'Cachalote', array['Ballena de esperma']::text[], 'worms', '137119'),
  ('mamifero_marino', 'Megaptera novaeangliae', 'Ballena jorobada', '{}'::text[], 'worms', '137092'),
  ('mamifero_marino', 'Balaenoptera physalus', 'Ballena fin', array['Ballena de aleta']::text[], 'worms', '137091'),
  ('mamifero_marino', 'Balaenoptera musculus', 'Ballena azul', '{}'::text[], 'worms', '137090'),
  ('pez', 'Engraulis ringens', 'Anchoveta', array['Anchoveta peruana']::text[], 'worms', '272287'),
  ('pez', 'Sardinops sagax', 'Sardina española', array['Sardina Monterrey']::text[], 'worms', '217452'),
  ('pez', 'Trachurus murphyi', 'Jurel', '{}'::text[], 'worms', '273303'),
  ('pez', 'Scomber japonicus', 'Caballa', array['Macarela estornino']::text[], 'worms', '127022'),
  ('pez', 'Merluccius gayi', 'Merluza común', array['Merluza']::text[], 'worms', '293628'),
  ('pez', 'Sarda chiliensis', 'Bonito', array['Bonito del Pacífico oriental']::text[], 'worms', '293729'),
  ('pez', 'Xiphias gladius', 'Pez espada', '{}'::text[], 'worms', '127094'),
  ('pez', 'Seriola lalandi', 'Dorado de altura', array['Jurel de la Baja']::text[], 'worms', '218436'),
  ('pez', 'Chirodactylus variegatus', 'Pintacha', array['Bilagay', 'Cheilodactylus variegatus']::text[], 'worms', '312121'),
  ('pez', 'Girella laevifrons', 'Baunco', array['Baúnco']::text[], 'worms', '314470'),
  ('pez', 'Graus nigra', 'Vieja negra', '{}'::text[], 'worms', '280941'),
  ('pez', 'Isacia conceptionis', 'Cabinza', '{}'::text[], 'worms', '281184'),
  ('pez', 'Callaus deliciosa', 'Lorna', array['Sciaena deliciosa']::text[], 'worms', '1674231'),
  ('pez', 'Paralichthys adspersus', 'Lenguado', array['Lenguado fino']::text[], 'worms', '275806'),
  ('pez', 'Cilus gilberti', 'Corvina', '{}'::text[], 'worms', '280187'),
  ('pez', 'Mugil cephalus', 'Lisa', array['Lisa rayada']::text[], 'worms', '126983'),
  ('pez', 'Odontesthes regia', 'Pejerrey de mar', '{}'::text[], 'worms', '281830'),
  ('pez', 'Genypterus maculatus', 'Congrio negro', '{}'::text[], 'worms', '278705'),
  ('pez', 'Medialuna ancietae', 'Acha', '{}'::text[], 'worms', '281540'),
  ('pez', 'Pinguipes chilensis', 'Rollizo', '{}'::text[], 'worms', '279407'),
  ('pez', 'Prionace glauca', 'Tiburón azul', '{}'::text[], 'worms', '105801'),
  ('pez', 'Isurus oxyrinchus', 'Marrajo', array['Mako']::text[], 'worms', '105839'),
  ('pez', 'Mola mola', 'Pez luna', array['Mola']::text[], 'worms', '127405'),
  ('invertebrado', 'Metacarcinus edwardsii', 'Jaiba marmola', '{}'::text[], 'worms', '440386'),
  ('invertebrado', 'Romaleon setosum', 'Jaiba peluda', array['Cangrejo peludo']::text[], 'worms', '877869'),
  ('invertebrado', 'Pyura chilensis', 'Piure', '{}'::text[], 'worms', '251256'),
  ('invertebrado', 'Concholepas concholepas', 'Loco', '{}'::text[], 'worms', '395353'),
  ('invertebrado', 'Fissurella latimarginata', 'Lapa negra', '{}'::text[], 'worms', '570473'),
  ('invertebrado', 'Loxechinus albus', 'Erizo', array['Erizo comestible']::text[], 'worms', '160809'),
  ('invertebrado', 'Heliaster helianthus', 'Estrella de mar', array['Sol de mar']::text[], 'worms', '255073'),
  ('invertebrado', 'Dosidicus gigas', 'Jibia', array['Calamar de Humboldt']::text[], 'worms', '342291'),
  ('invertebrado', 'Octopus mimus', 'Pulpo del norte', array['Pulpo de los Changos']::text[], 'worms', '342001'),
  ('invertebrado', 'Perumytilus purpuratus', 'Chorito maico', '{}'::text[], 'worms', '600490'),
  ('invertebrado', 'Argopecten purpuratus', 'Ostión del norte', array['Concha de Abanico']::text[], 'worms', '394269'),
  ('invertebrado', 'Mesodesma donacium', 'Macha', '{}'::text[], 'worms', '367843'),
  ('invertebrado', 'Emerita analoga', 'Pulga de mar', array['Cangrejo topo']::text[], 'worms', '467695'),
  ('invertebrado', 'Austromegabalanus psittacus', 'Picoroco', '{}'::text[], 'worms', '535006'),
  ('invertebrado', 'Grimothea monodon', 'Langostino colorado', array['Langosta chaparra', 'Pleuroncodes monodon']::text[], 'worms', '1607502'),
  ('invertebrado', 'Chiton granosus', 'Chitón', array['Quitón con granos']::text[], 'worms', '386777'),
  ('invertebrado', 'Tegula atra', 'Caracol negro', array['Tegula negra']::text[], 'worms', '533469'),
  ('invertebrado', 'Chrysaora plocamia', 'Medusa', array['Medusa boca de bandera']::text[], 'worms', '287210'),
  ('alga_flora', 'Macrocystis pyrifera', 'Huiro', array['Kelp gigante']::text[], 'worms', '232231'),
  ('alga_flora', 'Lessonia trabeculata', 'Huiro palo', '{}'::text[], 'worms', '373655'),
  ('alga_flora', 'Lessonia berteroana', 'Huiro negro', '{}'::text[], 'worms', '666977'),
  ('alga_flora', 'Ulva lactuca', 'Lechuga de mar', array['Lechuga marina']::text[], 'worms', '145984'),
  ('alga_flora', 'Pyropia columbina', 'Luche', '{}'::text[], 'worms', '626037'),
  ('alga_flora', 'Gracilaria chilensis', 'Pelillo', '{}'::text[], 'worms', '373381'),
  ('alga_flora', 'Chondracanthus chamissoi', 'Chicoria de mar', array['Mococho']::text[], 'worms', '213951'),
  ('alga_flora', 'Durvillaea antarctica', 'Cochayuyo', '{}'::text[], 'worms', '373370'),
  ('otro', 'Chelonia mydas', 'Tortuga verde', '{}'::text[], 'worms', '137206'),
  ('otro', 'Lepidochelys olivacea', 'Tortuga olivácea', array['Tortuga Golfina']::text[], 'worms', '220293'),
  ('otro', 'Dermochelys coriacea', 'Tortuga laúd', '{}'::text[], 'worms', '137209');

-- 1) Las especies de la semilla (sin source_id) se reconocen por su nombre científico
--    actual o antiguo, y conservan su id y su nombre común.
update public.species s
   set scientific_name = c.nombre_cientifico,
       source = c.source,
       source_id = c.source_id,
       aliases = (select coalesce(array_agg(distinct a order by a), '{}'::text[])
                    from unnest(s.aliases || c.aliases) a)
  from catalogo_tmp c
 where s.source_id is null
   and (
        lower(s.scientific_name) = lower(c.nombre_cientifico)
        or lower(s.scientific_name) = any (select lower(a) from unnest(c.aliases) a)
   );

-- 2) El resto se agrega, salvo lo que ya esté cargado.
insert into public.species (common_name, scientific_name, category, source, source_id, aliases)
select c.nombre_comun, c.nombre_cientifico, c.categoria::public.species_category,
       c.source, c.source_id, c.aliases
  from catalogo_tmp c
 where not exists (
   select 1 from public.species s
    where s.source = c.source and s.source_id = c.source_id
 );

drop table catalogo_tmp;
