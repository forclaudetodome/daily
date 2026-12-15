/**
 * Approximate country figures (c. 2023, rounded): population (millions), land+water area
 * (thousand km²), GDP per person (US$ thousands, nominal), life expectancy (years).
 * Rounds only use countries whose values are well separated, so small data differences
 * can't change the correct order.
 */
export interface Country {
  name: string
  flag: string
  pop: number
  area: number
  gdp: number
  life: number
}

const RAW = `
China|🇨🇳|1410|9597|12.6|78
India|🇮🇳|1430|3287|2.5|72
United States|🇺🇸|335|9834|80|77.5
Indonesia|🇮🇩|278|1905|4.9|71
Pakistan|🇵🇰|240|882|1.5|66
Nigeria|🇳🇬|224|924|1.6|54
Brazil|🇧🇷|216|8516|10|76
Bangladesh|🇧🇩|173|148|2.6|73
Russia|🇷🇺|144|17098|13|73
Mexico|🇲🇽|129|1964|13|75
Ethiopia|🇪🇹|127|1104|1.1|66
Japan|🇯🇵|124|378|34|84.5
Philippines|🇵🇭|117|300|3.9|72
Egypt|🇪🇬|113|1002|3.5|71
Vietnam|🇻🇳|99|331|4.3|74.5
Iran|🇮🇷|89|1648|4.5|74.5
Turkey|🇹🇷|85|784|13|78
Germany|🇩🇪|84|357|53|81
Thailand|🇹🇭|72|513|7.2|79
United Kingdom|🇬🇧|68|244|49|81
France|🇫🇷|68|644|45|82.5
Italy|🇮🇹|59|301|38|83
South Africa|🇿🇦|60|1221|6|62
Kenya|🇰🇪|55|580|2|62
South Korea|🇰🇷|52|100|33|83.5
Colombia|🇨🇴|52|1142|6.9|77
Spain|🇪🇸|48|506|33|83.5
Argentina|🇦🇷|46|2780|13.7|77
Canada|🇨🇦|40|9985|53|82
Poland|🇵🇱|37|313|22|78
Saudi Arabia|🇸🇦|36|2150|31|77.5
Australia|🇦🇺|27|7692|65|83.5
Chile|🇨🇱|20|756|17|80
Netherlands|🇳🇱|18|42|62|82
Greece|🇬🇷|10.4|132|23|81
Portugal|🇵🇹|10.4|92|27|81.5
Sweden|🇸🇪|10.5|450|56|83
Israel|🇮🇱|9.8|22|53|82.5
Switzerland|🇨🇭|8.8|41|100|84
Norway|🇳🇴|5.5|385|88|83
Ireland|🇮🇪|5.3|70|104|82.5
New Zealand|🇳🇿|5.2|268|48|82
Singapore|🇸🇬|5.9|0.73|85|83
Iceland|🇮🇸|0.39|103|78|83
Peru|🇵🇪|34|1285|7.8|77
Morocco|🇲🇦|37|447|3.7|75
Ghana|🇬🇭|34|239|2.3|64
Mongolia|🇲🇳|3.4|1564|5|71
`

export const COUNTRIES: Country[] = RAW.trim()
  .split('\n')
  .map((l) => {
    const [name, flag, pop, area, gdp, life] = l.split('|')
    return { name, flag, pop: +pop, area: +area, gdp: +gdp, life: +life }
  })

export type StatKey = 'pop' | 'area' | 'gdp' | 'life'

export const STATS: Record<StatKey, { label: string; fmt: (v: number) => string; minRatio?: number; minGap?: number }> = {
  pop: { label: 'Population', fmt: (v) => (v >= 1 ? `${v.toLocaleString('en-GB')} million` : `${Math.round(v * 1000)} thousand`), minRatio: 1.25 },
  area: { label: 'Area', fmt: (v) => (v >= 1 ? `${Math.round(v * 1000).toLocaleString('en-GB')} km²` : `${Math.round(v * 1000)} km²`), minRatio: 1.3 },
  gdp: { label: 'GDP per person', fmt: (v) => `$${Math.round(v * 1000).toLocaleString('en-GB')}`, minRatio: 1.3 },
  life: { label: 'Life expectancy', fmt: (v) => `${v} years`, minGap: 2.5 },
}
