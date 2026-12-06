#!/bin/bash
# renders every storyboard page: horror/chabi/sb_<scene>_<page>.png
cd "$(dirname "$0")/../.."
counts=(5 14 16 13 15 27 12)
for s in 1 2 3 4 5 6 7; do n=${counts[$((s-1))]}; pages=$(( (n+17)/18 ))
 for ((p=0;p<pages;p++)); do k=$(( n-18*p )); [ $k -gt 18 ] && k=18; rows=$(( (k+2)/3 )); h=$(( rows*464+70 ))
  node horror/shot.mjs "horror/chabi/sb.html?scene=$s&page=$p" horror/chabi/sb_${s}_$p.png 1920 $h 2>&1 | grep -E "ERR" ; done; done
ls horror/chabi/sb_*.png
