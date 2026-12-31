# ICSim · Cycle

**Visualisation hors ligne / Offline viewer · v1.0.0**

### Français

Téléchargez [dashboard.html](dashboard.html) depuis GitHub avec **Download raw file**, puis ouvrez ce fichier dans votre navigateur. Cliquez sur **Exemple** pour réinitialiser la vue. Série numérique simulée de 400 points, en unités brutes. Import possible en CSV index,valeur. Aucune connexion au bus. Aucune donnée ne quitte le navigateur. Limite de 5 Mo par fichier, décimales avec point. Aucun fichier importé n’est enregistré.

### English

Download [dashboard.html](dashboard.html) as a raw file, open it locally and select **English**. Two phases of 200 simulated points each, in raw units. The peak starts the second phase. Accepts index,value CSV. No bus connection or execution of scenario.py. Select **Example** to reset. Files stay in memory on your device. Limit 5 MB per file. Use a decimal point.

### Tests et contributions / Tests and contributions

Node.js 22+ · `node --test test.cjs`. La version stable concerne la visualisation locale. Les essais matériels, la base distante et les dépendances externes ne sont pas certifiés. The stable release covers the local viewer only. For bug reports, include the browser version, expected result and a minimal synthetic example. Never attach credentials or private logs.

[MIT](LICENSE) · [Périmètre des droits / Rights and exclusions](RIGHTS.md)

---

# ICSim · chronologie d’un tableau de bord virtuel

Le scénario Python associe la position d’une aiguille à un indicateur de direction. L’objectif de cette démonstration est de vérifier la cohérence des phases du scénario sans interface CAN ni véhicule.

## Architecture de la simulation

```mermaid
flowchart LR
    A[Horloge du scénario] --> B{Phase}
    B -->|Montée| C[Aiguille croissante et gauche]
    B -->|Descente| D[Aiguille décroissante et droite]
    C --> E[Interface virtuelle SocketCAN]
    D --> E
    E --> F[Affichage ICSim]
```

Dans [scenario.py](scenario.py), une seule boucle principale exécute les deux phases l’une après l’autre. Les deux indications sont coordonnées à chaque étape. Le programme ne crée pas de threads.

## Résultats du calcul hors ligne

Les bornes des deux boucles de la révision b3bd35e donnent **400 étapes par cycle**. Les valeurs sont des unités internes, sans conversion supposée en km/h.

| Phase | Indicateur | Première valeur | Dernière valeur | Étapes |
| --- | --- | ---: | ---: | ---: |
| Montée | Gauche | 0 | 11 940 | 200 |
| Descente | Droite | 12 000 | 60 | 200 |

Le maximum appartient au début de la descente. Le zéro revient au cycle suivant. Les pauses demandées totalisent 4 s par cycle. Ce calcul ne mesure ni la durée réelle d’exécution ni la latence du tableau de bord.

## Démonstration Python sans bus

Ce calcul autonome reproduit uniquement la série numérique. Il n’importe pas le contrôleur et ne transmet aucune donnée.

```python
montee = list(range(0, 12000, 60))
descente = list(range(12000, 0, -60))
cycle = montee + descente
assert len(montee) == len(descente) == 200
assert cycle[199:202] == [11940, 12000, 11940]
print(len(cycle), cycle[0], max(cycle), cycle[-1])
# 400 0 12000 60
```

## Ce qui reste à mesurer

Pour valider l’affichage, il faudrait comparer les instants de transition prévus aux images horodatées du simulateur. Aucun relevé de latence ni essai sur véhicule réel n’est revendiqué.
