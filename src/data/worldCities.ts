/** Prefijo de los lugares que no están en el catálogo: "libre:París, Francia" */
export const FREE_CITY_PREFIX = 'libre:';

/** Sugerencias de búsqueda. Cualquier otro lugar también se puede escribir a mano. */
export const WORLD_CITIES: { group: string; places: string }[] = [
  {
    group: 'América',
    places:
      'Cali, Colombia|Barranquilla, Colombia|Santa Marta, Colombia|San Andrés, Colombia|Cúcuta, Colombia|Bucaramanga, Colombia|Pereira, Colombia|Quito, Ecuador|Guayaquil, Ecuador|Galápagos, Ecuador|Lima, Perú|Cusco, Perú|La Paz, Bolivia|Santa Cruz, Bolivia|Asunción, Paraguay|Montevideo, Uruguay|Punta del Este, Uruguay|Córdoba, Argentina|Mendoza, Argentina|Bariloche, Argentina|Ushuaia, Argentina|São Paulo, Brasil|Río de Janeiro, Brasil|Boa Vista, Brasil|Manaos, Brasil|Florianópolis, Brasil|Ciudad de México, México|Guadalajara, México|Monterrey, México|Tulum, México|San José, Costa Rica|Ciudad de Guatemala, Guatemala|San Salvador, El Salvador|Managua, Nicaragua|Tegucigalpa, Honduras|La Habana, Cuba|Varadero, Cuba|San Juan, Puerto Rico|Oranjestad, Aruba|Willemstad, Curazao|Kralendijk, Bonaire|Puerto España, Trinidad y Tobago|Houston, Estados Unidos|Dallas, Estados Unidos|Atlanta, Estados Unidos|Washington, Estados Unidos|Boston, Estados Unidos|Chicago, Estados Unidos|Los Ángeles, Estados Unidos|San Francisco, Estados Unidos|Las Vegas, Estados Unidos|Toronto, Canadá|Montreal, Canadá|Vancouver, Canadá',
  },
  {
    group: 'Europa',
    places:
      'Barcelona, España|Valencia, España|Sevilla, España|Málaga, España|Bilbao, España|Vigo, España|Tenerife, España|Gran Canaria, España|Palma de Mallorca, España|Oporto, Portugal|Funchal, Portugal|París, Francia|Niza, Francia|Roma, Italia|Milán, Italia|Venecia, Italia|Florencia, Italia|Nápoles, Italia|Londres, Reino Unido|Edimburgo, Reino Unido|Dublín, Irlanda|Ámsterdam, Países Bajos|Bruselas, Bélgica|Berlín, Alemania|Múnich, Alemania|Fráncfort, Alemania|Zúrich, Suiza|Ginebra, Suiza|Viena, Austria|Praga, República Checa|Budapest, Hungría|Varsovia, Polonia|Atenas, Grecia|Santorini, Grecia|Copenhague, Dinamarca|Estocolmo, Suecia|Oslo, Noruega|Helsinki, Finlandia|Estambul, Turquía',
  },
  {
    group: 'Asia, África y Oceanía',
    places:
      'Dubái, Emiratos Árabes Unidos|Doha, Catar|Tel Aviv, Israel|Jerusalén, Israel|El Cairo, Egipto|Marrakech, Marruecos|Casablanca, Marruecos|Ciudad del Cabo, Sudáfrica|Nairobi, Kenia|Zanzíbar, Tanzania|Bangkok, Tailandia|Phuket, Tailandia|Bali, Indonesia|Singapur, Singapur|Tokio, Japón|Osaka, Japón|Seúl, Corea del Sur|Pekín, China|Shanghái, China|Hong Kong, China|Nueva Delhi, India|Malé, Maldivas|Sídney, Australia|Melbourne, Australia|Auckland, Nueva Zelanda',
  },
];
