# Chinatown C.0.1 traffic specification
User-defined game road layout. Lane counts are total; assume equal directional split on two-way roads.

| Road | Lanes | Direction |
|---|---:|---|
| Mason | 4 | North/South |
| Powell | 4 | North/South |
| Grant | 2 | North only |
| Kearny | 4 | North/South |
| Montgomery | 4 | North/South |
| Sutter | 4 | West/East |
| Bush | 4 | East only |
| Pine | 4 | West only |
| California | 4 | West/East |
| Sacramento | 2 | West only |
| Commercial | 2 | West only, Kearny to Grant, between Sacramento and Clay |
| Clay | 2 | East only |
| Washington | 2 | West only |
| Jackson | 2 | East only |
| Pacific | 2 | West only |
| Broadway | 4 | West/East |
| Vallejo | 4 | West/East |

Commercial Street is an explicit exception to east-west alley removal. Apply to road geometry, markings, signs and future NPC/Waymo traffic. Stockton and other unspecified roads remain unspecified. Preserve spawn at Bush and Grant. Specification only; implementation pending.
