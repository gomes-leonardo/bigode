# Checagens do arquivo final

| Nº | Checagem | Resultado |
|---|---|---|
| 1 | Folhas de contato, 1 quadro a cada 5 s | `folha-bloco1.png` a `folha-bloco6.png`, mais `folha-estilo.png` |
| 2 | Quadro 0 | Praia, mata, névoa e "BRASIL, 1500" na areia. Pessoa pequena, deitada, sem close |
| 3 | Trecho parado (`freezedetect=n=-60dB:d=1.5`) | Nenhum (`freeze.txt`) |
| 4 | Mudança por segundo | Nenhum segundo parado. Menor valor: 0,35 em 2:47 (`mudanca-por-segundo.png`) |
| 5 | Coqueiros | Nenhum nas folhas nem na revisão de 1 quadro por trecho de 4 s |
| 6 | Povos Tupi | Sem caricatura, sem nudez em close, sem violência |
| 7 | Textos e datas | 21, 22 e 26 de abril, 1º de maio, 1500 e 1553 conferidos. Tudo em pt-BR |
| 8 | Som do stem (sem voz) | −32,9 LUFS integrado, pico real −5,9 dBTP |
| 8 | Música | Mediana −37,7 LUFS (momentâneo) |
| 8 | Música e voz | A voz não está nesta sessão. Com voz em −14 a −14,5 LUFS, a música fica cerca de 23 dB abaixo. Conferir na mixagem |
| 8 | Efeitos | 217 entradas com tempo em `efeitos-com-tempo.txt` |
| 9 | Sincronia | Trocas de bloco em 0:44,0, 2:05,4, 2:57,6, 6:02,0 e 8:33,4, dentro das pausas da narração |
| 10 | Duração | 582,600 s (17.478 quadros a 30 fps). Narração: 582,28 s. Cauda: 0,32 s |

Arquivo: H.264, 1920x1080, yuv420p, 30 fps, AAC estéreo 48 kHz. Stem = música + efeitos, no mesmo ganho.

O stem sozinho fica longe de −14 LUFS porque a voz é que leva a mixagem a esse nível.
