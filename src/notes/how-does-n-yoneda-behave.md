---
title: "How does n-Yoneda behave?"
date: 2025-09-15
summary: Generalising the Yoneda lemma upward by using the classical lemma itself as a parameter — and what that buys you in Isbell duality.
image: /assets/img/glyphs/scene-n-yoneda.svg
imageAlt: "The classical Yoneda star of arrows into an object, and the same picture one level up with functors in place of objects."
imageWidth: 520
imageHeight: 346
authors: Abhiram Srinivas and Rahul Balaji
pdf: /assets/files/how-does-n-yoneda-behave.pdf
---

## Introduction

This is a procedure to generalize the Yoneda lemma to higher dimensions using the standard Yoneda lemma (1-Yoneda lemma) as a parameter of sorts.

The flow of the project will go as such: we start by defining 2-categories and then $n$-categories. This is followed by the 2-Yoneda lemma and how all these higher Yoneda lemmas are linked to the 1-Yoneda lemma. Finally, we conclude with where we would want to use this tool.

## Higher categories

Say there exist two categories $C$ and $D$ and parallel functors $F, G, H$ and $I$ such that

<figure class="note-figure">
  <img src="/assets/img/glyphs/ncat-parallel.svg" alt="Four parallel functors F, G, H and I from the category C to the category D." width="460" height="182">
</figure>

From this we can see the appearance of a category of functors with the morphism class only being the natural transformations (represented by the double arrows).

<figure class="note-figure">
  <img src="/assets/img/glyphs/ncat-2category.svg" alt="Parallel functors from C to SET with double arrows between them, representing natural transformations." width="460" height="204">
  <figcaption>the double arrows are the natural transformations</figcaption>
</figure>

This is what we might call 2-categories. However, this procedure can be carried out again by replacing $C$ with the 2-category just taken and having another set of parallel functors from the category of functors to another category. Let us be more specific by changing $D$ to $\mathrm{SET}$, and formalize the notion of 2-categories so we can apply the Yoneda lemma on this setup.

$$\mathbf{F} \Longrightarrow ob\,\mathbf{F}=[F,G,H,\dots]$$

and the morphism set will be the natural transformation between them

$$hom(F,G)\cong NAT(F,G)$$

The Yoneda lemma for this will be defined as such. Let $A, B$ be 2 parallel functors such that

$$A,B: \mathbf{F}\longrightarrow SET$$

such that for any object $F$ of the 2-categories $A \longrightarrow hom(F,-)$, then

$$y_2 : NAT(A,B)\longrightarrow \text{B(F)}$$

is a bijection. This will be the Yoneda lemma for the second order. Let us now see the direct consequences of this, and of the existence of the first order Yoneda lemma on this.

<figure class="note-figure">
  <img src="/assets/img/glyphs/ncat-square.svg" alt="The 2-Yoneda square, relating H and G through B, A, the bijections y-two and the components of Phi." width="640" height="300">
</figure>

where

$$\Phi_G:A(G)\longrightarrow B(G)$$

Restricting $F$ to $F = c(X_0,-)$ we see the 1-Yoneda connection for any object (of $\mathbf{F}$) $G$ is as such:

$$NAT(F,G) \cong G(X_0)$$

As we can see, there is a "parametrization" of the 1-Yoneda in the 2-Yoneda's logic flow.

<figure class="note-figure">
  <img src="/assets/img/glyphs/ncat-square-parametrised.svg" alt="The same square with the 1-Yoneda bijections substituted into the two lower nodes." width="640" height="300">
  <figcaption>the same square, with the 1-Yoneda bijections written in</figcaption>
</figure>

Observing this, let us go deeper into 2-Yoneda and try to answer if we can have 1-Yoneda like behavior without the hom functor condition. Restricting $B$ as a hom functor, we see

$$y_2:NAT(hom(F,-),hom(G,-))\longrightarrow hom(G,F)$$

is a bijection

$$y_2(\Phi)\longrightarrow I\in hom(F,G)$$

and

$$y_2^{-1}(I)=\Phi$$

so we can see that

$$y_2^{-1}(I)_H=\Phi_H:hom(F,H)\longrightarrow hom(G,H)$$

but from the 1-Yoneda lemma, we can say

$$y_2^{-1}(I)_H=\Phi_H:hom(F,H)\cong H(X_0)\longrightarrow hom(G,H)$$

introducing $y_1$ (1-Yoneda bijection)

$$y_2^{-1}(I)_H\circ y_1^{-1}:H(X_0)\longrightarrow hom(G,H)$$

From this we can say that if the $\Phi_H$ component of the natural transformation is an isomorphism, then we can have an equivalence between $H(X_0)$ and $NAT(G,H)$.

$G$ and $H$ are 2 parallel functors from $C$ to $SET$, not necessarily hom functors. The point to drive home is that due to this isomorphism, there is a Yoneda-like behavior without ever bringing in hom functors.

The condition for the existence of this wouldn't have been so clear had we not looked at the problem from a higher position; this is what we are motivating.

There are some more relations we can form. Let's first start off at the 2-Yoneda lemma,

$$y_2:NAT(A,B)\longrightarrow B(F)$$

continuing under the same conditions with an addition as such: say that $B$ is $hom(G,-)$ for some $G$ in $\mathbf{F}$ such that $G=c(X_i,-)$, and $A$ is $hom(F,-)$ as discussed. We see

$$y_2:NAT(hom(F,-),hom(G,-))\longrightarrow hom(G,F)\cong F(X_i)$$

Essentially, we find a bijection

$$NAT(hom(F,-),hom(G,-))\longrightarrow F(X_i)$$

$$\dots\cong NAT(NAT(F,-),NAT(G,-))\cong NAT(G,F)\cong F(X_i)$$

This will be a direct extension to $n$ dimensions as long as we set our conditions accordingly. Going back to

$$y_2:NAT(hom(F,-),hom(G,-))\longrightarrow hom(G,F)$$

we can insert the 1-Yoneda lemma much earlier in the analysis.

$$y_2:NAT(hom(F,-)\cong -(X_0),hom(G,-)\cong -(X_0))\longrightarrow hom(G,F)\cong F(X_i)$$

## Future directions

### Isbell duality

We can explore these results on enriched 2-categories and mainly on the Isbell duality to get a deeper insight into deeper, more fundamental connections between presheaves and copresheaves. The goal is to find the "space" from which both geometry and algebra arise. A diagrammatic representation would look like:

<figure class="note-figure">
  <img src="/assets/img/glyphs/ncat-isbell.svg" alt="A space mapping to an algebra side and a geometry side, with Isbell duality between them." width="560" height="220">
</figure>

The Isbell duality relates higher geometry (presheaves) and higher algebra (copresheaves).

$$(\mathcal{O}\vdash spec):Copresheaves\xleftrightarrow{\quad} Presheaves$$

Rigorously, it is represented as such, with $C$ being any small $V$-enriched category:

$$(\mathcal{O}\vdash spec)_{C,\nu}:[C,\nu]^{op}\xleftrightarrow{\quad}[C^{op},\nu]$$

where

$$\mathcal{O}(X)_{C,\nu}:c\longmapsto [C^{op},\nu](X,C(-,c))$$

and

$$spec(A)_{C,\nu}:c\longmapsto [C,\nu]^{op}(C(c,-),A)$$

Going deeper into this statement, we will start with this type of category: $\mathbf{F} = \nu\text{-enriched } 2\text{-category}$. This is the category of the parallel functors between a category $C$ and its enrichment $V$. We do the same procedure as above, except we replace $SET$ with $V$. This is the statement we will be going into:

$$[\mathbf{F},\nu]^{op}(\mathcal{O}(X),A) := [\mathbf{F}^{op},\nu](X,Spec(A))$$

Taking the end expression

$$[\mathbf{F},\nu]^{op}(\mathcal{O}(X),A)=\int_{F\in\mathbf{F}}\nu(A(F),\mathcal{O}(X)(F))$$

Expanding $\mathcal{O}(X)(F)$

$$[\mathbf{F},\nu]^{op}(\mathcal{O}(X),A)=\int_{F\in\mathbf{F}}\nu(A(F)[F^{op},\nu](X,c(-,F)))$$

Then

$$[\mathbf{F},\nu]^{op}(\mathcal{O}(X),A)=\int_{F\in\mathbf{F}}\int_{G\in \mathbf{F}}\nu(A(F),\nu(X(G),c(G,F)))$$

Rearranging, we get

$$[\mathbf{F},\nu]^{op}(\mathcal{O}(X),A)=\int_{G\in \mathbf{F}}\int_{F\in\mathbf{F}}\nu(X(G),\nu((A(F),c(G,F)))$$

From this we get

$$[\mathbf{F},\nu]^{op}(\mathcal{O}(X),A)=\int_{G\in \mathbf{F}}\nu(X(G),[\mathbf{F},\nu]^{op}(c(G,-),(A)))$$

and finally

$$[\mathbf{F},\nu]^{op}(\mathcal{O}(X),A)=\int_{G\in \mathbf{F}}\nu(X(G),Spec(A)(G))$$

Fixing $A$, the transformation of $Spec(A)$ behaves as such. $Spec(A)$ centered at $F$:

$$spec(A)(F)\longrightarrow[\mathbf{F},\nu]^{op}(C(F,-),A)$$

Taking it centered at $G$ — the hom functor $c(X_i,-)$:

$$spec(A)(G)\longrightarrow[\mathbf{F},\nu]^{op}(C(G,-),A)$$

We bring back the functors $A$ and $B$, but they are now enriched. We rewrite the above equation as such:

$$spec(A)(F)\longrightarrow[\mathbf{F},\nu]^{op}(A(functor),A)$$

and

$$spec(A)(G)\longrightarrow[\mathbf{F},\nu]^{op}(B,A)$$

Let $\Phi\in NAT(A,B)$. From the above, we can state

$$\Phi:Spec(A)(F)\longrightarrow Spec(A)(G)$$

This should be fine as $\Phi$ acts only on $A,B$ (functors). $\Phi$ is a natural transformation and hence has an image in $NAT(G,F)$ from the 2-Yoneda lemma

$$y_2:NAT(hom(F,-),hom(G,-))\longrightarrow hom(G,F)$$

Similarly, this has an image in $F(X_i)$ from the 1-Yoneda lemma

$$y_1:NAT(G,F)\longrightarrow F(X_i)$$

In conclusion, we can say

$$y_2^{-1}\circ y_1^{-1}(x):x\in(G(x_0)) \longmapsto \Phi:Spec(A)(F)\longrightarrow Spec(A)(G)$$

This connection is significant because simple functor images give us insight into generalized algebra transformations. Naturally, the same can be done to generalized geometry transformations as well. The take-home statement will be:

**Study of functor images** $\cong$ **study of a class of algebra and geometry transformations.**

Coming back on track,

$$[\mathbf{F},\nu]^{op}(\mathcal{O}(X),A)=\int_{G\in \mathbf{F}}\nu(X(G),Spec(A)(G))$$

will then just be

$$[\mathbf{F},\nu]^{op}(\mathcal{O}(X),A) := [\mathbf{F}^{op},\nu](X,Spec(A))$$

There is a lot more to go into, and with a lot more rigor. These tangents from the typical derivation allow us to visit many places and form previously unknown equivalences.

### Categorical K-theory

This is similar to K-theory — we take a class of all possible enrichments and do operations there. The base space is $\mathbf{F}$, similar to how we take the class of vector bundles and conduct operations on that class while the base space remains as is.

Starting with a category $C$, let $k$ be a class such that

$$k = [SET,\nu,\mu,\dots : \text{they can form an enriched category with } C]$$

We then explore the relations between different enriched categories with the help of the Isbell duality and $n$-Yoneda lemmas. For $\nu$-enriched $C$:

$$(\mathcal{O}\vdash spec)_{C,\nu}:[C,\nu]^{op}\xleftrightarrow{\quad}[C^{op},\nu]$$

and for $\mu$-enriched $C$:

$$(\mathcal{O}\vdash spec)_{C,\mu}:[C,\mu]^{op}\xleftrightarrow{\quad}[C^{op},\mu]$$

We can form a monoidal enriched category. For $\nu$-enriched $\mu$:

$$(\mathcal{O}\vdash spec)_{\mu,\nu}:[\mu,\nu]^{op}\xleftrightarrow{\quad}[\mu^{op},\nu]$$

and for $\mu$-enriched $\nu$:

$$(\mathcal{O}\vdash spec)_{\nu,\mu}:[\nu,\mu]^{op}\xleftrightarrow{\quad}[\nu^{op},\mu]$$

One can then conjecture the existence of morphisms:

$$\pi :\mathcal{O}_{C,\nu}\longrightarrow \mathcal{O}_{C,\mu}$$

and

$$\Pi:Spec_{C,\nu}\longrightarrow Spec_{C,\mu}$$

This would then give us relations between relations of higher geometry and higher algebras.

From this, it is clear that we get a broader and deeper view of the base category from the interactions of the enriching categories, analogous to how the study of vector bundles provides information about the base spaces.
