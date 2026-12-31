# Combien de palettes d’huile faut-il produire ?

**Étude indépendante sur trois huiles de Cevital à Béjaïa**

[Ouvrir le simulateur](https://saidxcode.github.io/cevital-supply-chain-optimization/#6) · [Télécharger le classeur Excel](reports/Cevital_Inventory_Planning.xlsx) · [English](README.md)

Un magasin commande 100 palettes. Une palette regroupe plusieurs bouteilles pour faciliter le transport. Il reste 20 palettes en stock et l’usine peut encore en produire 70. **Il en manque donc 10.** On aurait pu les préparer le mois précédent, à condition de payer leur stockage.

[![Ventes mensuelles et risque de rupture](assets/overview.jpg)](https://saidxcode.github.io/cevital-supply-chain-optimization/)

## À vous de décider

1. Dans le [simulateur](https://saidxcode.github.io/cevital-supply-chain-optimization/#6), fixez la réserve à **0 %**. L’usine cherche à couvrir les commandes sans garder de surplus.
2. Passez à **15 %**. Pour 100 palettes commandées, l’usine essaie de garder 15 palettes supplémentaires en fin de mois.
3. Augmentez les commandes de **20 %**. Changer la réserve ne suffit plus. Le temps disponible sur les lignes de production limite les livraisons.

## Quel compromis ?

Sur 10 000 essais simulés pour mai à juillet 2018, en conservant les commandes et capacités de référence, on obtient les résultats suivants.

| Réserve visée | Volume livré à temps | Au moins un manque | Besoin d’espace supplémentaire | Coût moyen simulé |
|---:|---:|---:|---:|---:|
| 0 % | 94,6 % | 93,3 % | 4,1 % | 13,06 M DA |
| 5 % | 96,4 % | 67,9 % | 7,7 % | 9,85 M DA |
| 10 % | 97,5 % | 54,7 % | 12,4 % | 8,01 M DA |
| 15 % | 98,3 % | 45,2 % | 23,4 % | 6,75 M DA |

**Pourquoi 98,3 % des palettes à temps et encore 45,2 % de risque de manque ?** Si un camion attend 100 palettes et que 99 sont prêtes, 99 % du volume est disponible. Pourtant, il manque bien une palette. La première mesure compte des palettes. La seconde compte les essais où il manque au moins une palette sur les trois mois.

La réserve de 15 % donne le coût moyen le plus bas des quatre plans. Elle impose cependant de chercher de la place supplémentaire dans près d’un essai sur quatre. Avant de retenir ce plan, il faudrait confirmer la disponibilité de cet espace et vérifier le prix réel des retards. Les prix fictifs sont modifiables dans le simulateur.

## Suivre les étapes

- [Ventes](https://saidxcode.github.io/cevital-supply-chain-optimization/#1) · Repérez les mois chargés de 2014 à 2017.
- [Prévisions](https://saidxcode.github.io/cevital-supply-chain-optimization/#2) · Comparez les ventes prévues et observées en 2017. Une méthode simple peut gagner.
- [Stocks](https://saidxcode.github.io/cevital-supply-chain-optimization/#3) · Lancez le défilement. Le solde devient négatif lorsque des clients attendent.
- [Production](https://saidxcode.github.io/cevital-supply-chain-optimization/#4) · Vérifiez le temps partagé entre les trois huiles.
- [Matières premières](https://saidxcode.github.io/cevital-supply-chain-optimization/#5) · Saisissez 1 000 palettes d’Elio. Il faut 168 000 bouteilles.
- [Rapport](https://saidxcode.github.io/cevital-supply-chain-optimization/#7) · Imprimez votre scénario en PDF ou exportez le plan en CSV.

Les [144 ventes mensuelles](data/sales.csv) proviennent d’un [mémoire de l’Université de Béjaïa](https://www.univ-bejaia.dz/xmlui/bitstream/handle/123456789/11113/Planification%20de%20la%20production.pdf?isAllowed=y&sequence=1). Les douze totaux annuels ont été contrôlés. Pour 2018, le mémoire présente des prévisions. Les coûts et risques sont simulés. Aucune économie réelle de Cevital ne peut en être déduite.

[Sources et vérifications](DATA_SOURCES.md) · [Méthodes](METHODS.md) · [Installation](README.md)
