---
title: Brief Introduction to Contrastive Learning Pretext Tasks for Visual Representation
description: To improve performance in visual feature representation from photos or videos for practical applications, we generally require large-scale human-annotated labeled data while training deep neural networks.
date: 2022-10-06
topics: [vision, self-supervised, augmentation]
cover: ./cover.webp
coverAlt: "A diagram of SimCLR: a photograph of a dog becomes two augmented views, one in colour and one in grey; each passes through an encoder f and a projection head g, and the two outputs are pulled to agree."
coverCaption: The illustration on contrastive learning pretext task for positive sample pair inspired by simCLR [@pmlr-v119-chen20j].
coverWidth: full
listPos: 0% 50%
bibliography: ./refs.bib
links:
  - { kind: pdf, href: "https://arxiv.org/pdf/2210.03163.pdf" }
  - { kind: arxiv, href: "https://arxiv.org/abs/2210.03163" }
cite:
  text: "Lu, Z. (2022) ‘Brief Introduction to Contrastive Learning Pretext Tasks for Visual Representation’. arXiv. doi: 10.48550/ARXIV.2210.03163."
  bibtex: |
    @misc{lu2021clVR,
      doi = {10.48550/ARXIV.2210.03163},
      url = {https://arxiv.org/abs/2210.03163},
      author = {Lu, Zhenyuan},
      title = {Brief Introduction to Contrastive Learning Pretext Tasks for
        Visual Representation},
      publisher = {arXiv},
      year = {2022}
    }
doi: 10.48550/ARXIV.2210.03163
motif:   # the chapter picture: two views of one image, pulled together
  - "#####.....#####"
  - "#...#.#.#.#...#"
  - "#.#.#######.#.#"
  - "#...#.#.#.#...#"
  - "#####.....#####"
---

## Abstract

To improve performance in visual feature representation from photos or videos for practical applications, we generally require large-scale human-annotated labeled data while training deep neural networks. However, the cost of gathering and annotating human-annotated labeled data is expensive. Given that there is a lot of unlabeled data in the actual world, it is possible to introduce self-defined pseudo labels as supervisions to prevent this issue. Self-supervised learning, specifically contrastive learning, is a subset of unsupervised learning methods that has grown popular in computer vision, natural language processing, and other domains. The purpose of contrastive learning is to embed augmented samples from the same sample near to each other while pushing away those that are not. In the following sections, we will introduce the regular formulation among different learnings. In the next sections, we will discuss the regular formulation of various learnings. Furthermore, we offer some strategies from contrastive learning that have recently been published and are focused on pretext tasks for visual representation.

## Introduction

Large-scale dataset collection and annotation are time-consuming and costly. To avoid time-consuming and costly data annotations, a number of self-supervised learning methods have recently been developed to learn visual representations from massive unlabeled photos or videos that are not involved in human annotations. One frequent way of learning such visual representations is to propose a pretext task for the neural network to perform with. Here, we leverage contrastive learning to focus on the pretext task.

![Two drawings of a one-dollar bill: from memory, a bare outline with a portrait and “ONE DOLLAR”; copied from a real bill, every seal, number and border.](./1.jpg "Left: Drawing of a dollar bill from memory. Right: Drawing subsequently made with a dollar bill present. Image source: Epstein, 2016."){#fig:dollar}

Consider Robert Epstein's experiment, in which the goal is to encourage participants to draw a detailed representation of a one-dollar bill (@fig:dollar). The image sketched for the dollar bill from memory is depicted in the figure on the left. While the dollar bill is presented, the correct figure is precisely drawn. As a result, the drawing produced by memory differs significantly from the drawing produced by the target presented [@epstein2016]. Regardless of how dissimilar these two pictures are, they share common representations such as Mr. Washington's figure, the one-dollar inscription, and others. Humans can comprehend that these two drawings depict the same target, one dollar. But what if we let the machine guess whether they are from the same image, which may require a representation based on a pair of positive sample pairs: a drawing and a dollar bill, and a pair of negative sample pairs: a random other drawing and a dollar bill. This is the concept of contrastive learning, which has lately been expanded to various algorithms.

## Loss Functions Among Different Learnings

The distinction between different learnings is primarily determined by training labels. There are four types of visual feature learning methods: (1) supervised learning, (2) semi-supervised learning, (3) weakly supervised learning, and (4) unsupervised learning (e.g. contrastive learning).

### Supervised Learning

For supervised learning, the model is given a dataset $$X\in(x_1,x_2,…,x_N )$$. Such dataset is associated with manually annotated labels $$Y_i$$. The training loss function is defined as follows:

$$loss(D)=\min_{\theta} \frac{1}{N} \sum_{i=1}^N loss(X_i,Y_i )$$

where $$D=\{X_i\}_{i=0}^N$$  is the $$N$$ labeled training data. The advantage of training models with human-annotated labels is that they produce significant outcomes in a variety of computer vision applications [@NIPS2012_c399862d; @6909475; @10.1109/ICCV.2015.510; @7298965]. However, label annotation is frequently extremely expensive, demanding advanced professional skills and domain expertise. As a result, the other four learning algorithms are now more common than supervised learning for lowering labeling costs.

### Semi-supervised Learning

The model is given a small labeled dataset X and a large unlabeled dataset Z for semi-supervised learning. This dataset is associated with manually annotated labels Y i. The following is the definition of the training loss function:

$$loss(D_1, D_2)=\min_{\theta} \frac{1}{N} \sum_{i=1}^N loss(X_i,Y_i )+\frac{1}{M}	\sum_{i=1}^{M}loss(Z_i, R(Z_i, X))$$

where $$D_1=\{X_i\}_{i=0}^N$$ is $$N$$ labeled training dataset, and $$D_2=\{Z_i \}_{i=0}^M$$ is $$M$$ unlabeled training dataset. $$R(Z_i,X)$$ is a function that represents the relationship between the unlabeled and labeled training datasets.

### Weakly Supervised Learning

A dataset $$X$$ is associated with a collection of coarse-grained labels $$C_i$$ for weakly supervised learning. The training loss function for $$X\in (x_1,x_2,…,x_i )$$ is defined as follows:

$$loss(D)=\min_{\theta} \frac{1}{N} \sum_{i=1}^N loss(X_i,C_i )	$$

where $$D_1=\{X_i\}_{i=0}^N$$ denotes the training dataset. In a weakly supervised learning system, a fine-grained label is substantially more expensive than a coarse-grained label. Because of this fact, the advantage of weak supervision labels is that it is relatively easier to gather large-scale datasets. For example, picture features collected from websites utilizing the hashtag as coarse-grained labels were recently introduced [@li2017; @DBLP:conf/eccv/MahajanGRHPLBM18].

### Unsupervised Learning

Unsupervised learning does not require human-annotated labels. Such techniques, like self-supervised learning, produce pseudo labels for grouping without any manually provided labels for the dataset involved. Another example is **contrastive learning** (We will introduce in the last section), which requires a huge amount of unlabeled data contrasted to certain identical labels in order to generate pseudo labels (e.g. this is not necessarily involved human annotations).

#### Self-supervised Learning

In self-supervised learning, a model is given a set of training data $$X_i$$ corresponding to its pseudo label $$P_i$$ that is generated autonomously for a pre-defined pretext task with no human annotations. Such labels $$P_i$$ can be constructed using image features [@7780647; @DBLP:conf/eccv/NorooziF16; @zhang2016colorful; @gidaris2018unsupervised] or other specified approaches [@sanchez2013].

The training loss function is defined as:

$$loss(D)=\min_{\theta} \frac{1}{N} \sum_{i=1}^N loss(X_i,P_i )	$$

where $$D=\{P_i\}_{i=0}^N$$ is $$N$$ training dataset with pseudo labels $P_i$.

## Contrastive Learning

Machine learning algorithms can be classified statistically into generative and discriminative models. The generative method computes $$p(X|y)$$ given the joint distribution $$P(X,Y)$$, $$X$$ as the input variables, and $$Y$$ as the labels, whereas the discriminative method computes $$p(Y|x)$$. For a long time, most academics felt that developing models that understood the relationship between x was the only way to achieve representation learning.

![SimCLR: one photo of a dog becomes two augmented views; each passes through an encoder f and a projection head g, and training makes the two outputs agree.](./cover.webp "simCLR Framework for a pair of positive samples."){-}

Some recent contrastive learning studies (e.g., SimCLR, Deep InfoMax) demonstrate that discriminative models have the potential for representation learning [@pmlr-v119-chen20j]. The most prevalent method in contrastive learning is Noise Contrastive Estimation (NCE), which is structured as:

$$L=\mathbf{E}_{x, x^+, x^-}[-log(\frac{e^{f(x)^T f(x^+)}}{e^{f(x)^T f(x^+)}+e^{f(x)^T f(x^-)}}]$$

where $$x^+$$ is identical to $$x$$, $$x^-$$ is not, and $$f$$ is the encoder. In actuality, the similarity estimation and encoder may differ from instance to case.

![ImageNet top-1 accuracy against model size: 2018 methods near 50%, 2019 ones at 59 to 69%, and 2020 ones such as SimCLR and BYOL at 69 to 79%, beside supervised (76%).](./2.jpg "Self-supervised representation learning performance on ImageNet top-1 accuracy."){#fig:imagenet max=70%}

@fig:imagenet shows the performance of self-supervised representation learning on ImageNet top-1 accuracy, using the linear classification technique. The capacity of self-supervised learning to extract features is fast nearing that of the supervised technique (ResNet50). All of the models listed above, with the exception of BigBiGAN, are contrastive self-supervised learning approaches [@Liu_2021].

### Pretext Tasks

#### Instant Discrimination

![Four copies of one photo of a dog: the original, with noise, blurred, and tinted green. The colours change; the dog does not.](./3.jpg "Color transformation as pretext task."){#fig:color max=30%}

Color transformation produces basic transformations of color levels in an image, such as gaussian blurring, Gaussian noise, color distortion, grayscale conversion, and so on (@fig:color). One example of how a model learns to distinguish similar images with different hues [@pmlr-v119-chen20j]. The authors of this SimCLR study emphasize the relevance of a positive sample by offering data augmentation in ten different forms (@fig:views). This data augmentation uses multiple perspectives to augment the positive pairs. SimCLR chooses $$N$$, 8196 as the batch size.

![The original photo of a dog and nine changes of it: crop, crop and flip, grey, colour jitter, rotation, cutout, Gaussian noise, Gaussian blur and Sobel edges.](./4.jpg "Ten different views adopted by SimCLR."){#fig:views}

The pairwise contrastive loss is defined as:

$$l_{i,j}=-log \frac{exp(sim(\hat{x_i}, \hat{x_j})/\tau)}{\sum_{k=1}^{2N}1_{[k\neq i]} exp(sim(\hat{x_i}, \hat{x_k})/\tau)} $$

where $\hat{x_j} (j=1,2,…,2N)$ is the augmentation of N samples. $\hat{x_i}$ and $\hat{x_j}$ is a pair of positive examples derived from one original sample. The rest $2(N-1)$ are treated as negative ones.

The summed-up loss:

$$L=\frac{1}{2N} \sum_{k=1}^N [l_{2i-1,2i}+l_{2i,2i-1}]$$

#### Global-Local Contrast

The global-local contrast, also known as the context-instance contrast, is particularly concerned with assessing the relationship between sample local features and global feature representation. The purpose of this type of global-local comparison learning is to learn the local feature representation that should be linked with global content. We will introduce three different implementations of this learning in the following content: (1) jigsaw puzzle, (2) frame order-based learning, and (3) future prediction task.

- Jigsaw Puzzle

![A photo of a tiger cut into a 3 by 3 grid of tiles, (a) in order and (b) shuffled; the model learns by putting each tile back in its place.](./5.jpg "One example of a Jigsaw puzzle."){#fig:jigsaw max=80%}

@fig:jigsaw depicts the original image (a) and the reshuffled image (b), which is the positive sample to the (a). Solving Jigsaw puzzles is a challenge in learning local features from a global (e.g. original image) using an unsupervised method. The general process of this algorithm is to estimate the encoder to determine the right relative location of the reshuffled patches from a picture. The original image is fixed as an anchor in contrastive learning, and the augmentation of the original image is generated by reshuffled patches as positive samples. The remaining images/content were then viewed as negative samples to the original image (Misra and van der Maaten 2019). Predict relative position was another related method [@10.1109/ICCV.2015.167], and image rotation [@gidaris2018unsupervised] are demonstrated in (@fig:spatial).

![One photo of an elephant used three ways: guess where one patch sits next to another (top right), guess how far the image was turned, and solve a 2 by 2 jigsaw.](./6.jpg "Three main methods for spatial contrast: predict relative position, rotation, and Jigsaw."){#fig:spatial}

- Frame Order Based

The frame ordered-based contrast is applied to time-varying data. These applications could be a sequence of sensor data (e.g., real-time MRI) or a picture frame (e.g. movie). Sensor data or a video with a sequence of linked frames that is closed on time stamp is more likely to be relevant than those that are distanced. This method is useful for solving a pretext task to learn the visual representation of a video or sensor data clip, which can then be used to restore the coherence of a video or real-time MRI clip.

Similar to the Jigsaw Puzzle section, we reshuffled the frame order from the original sequence of the image frames as the positive sample, and all the remaining frames in the dataset as the negative sample.

Another approach is to randomly sample two clips of the same length from the same video. The purpose is to train the model using the contrastive loss. If two clips from the same video are compared, they will be closer than clips from different videos (negative pairs). Qian's team studied a method for comparing the similarity of two positive samples to negative ones. In the embedding space, the contrastive loss is utilized to train the network to attract clips from the same video and repel clips from other videos [@qian2020]:

$$l_{i,j}=-log \frac{exp(sim(\hat{z_i}, \hat{z_j})/\tau)}{\sum_{k=1}^{2N}1_{[k\neq i]} exp(sim(\hat{z_i}, \hat{z_k})/\tau)} $$

where $$z_i$$,$$z_i'$$ are the encoded representation of the two augmentations of clips of the i-th input video. The InfoNCE contrastive loss is denoted as $$L=1/N \sum_{i=1}^N L_i sim(u,v)=(u^T v)/(\|u\|_2 \|v\|_2 )$$ is the inner product between normalized vectors. The positive pairs are two augmentations of the clips from the same frames (video).

![CVRL: two clips from one video, a sampled time apart, are augmented and encoded by a 3D CNN; clips of the same video attract, clips of different videos repel.](./7.jpg "Overview of the proposed spatiotemporal Contrastive Video Representation Learning (CVRL) framework."){#fig:cvrl}

The authors sample a temporal interval from a monotonically declining distribution from a raw video. The temporal interval is the number of frames between the start positions of two clips, and this interval is used to sample two segments from a video. The clips are then subjected to a temporally consistent spatial augmentation before being fed into a 3D backbone with an MLP head [@qian2020].

- Future Prediction

![CPC on an audio wave: each slice is encoded as z, an autoregressive model sums the past into c_t, and c_t predicts the codes of the next four slices.](./8.jpg "Contrastive Predictive Coding."){#fig:cpc}

Future prediction is the most often used strategy for evaluating future or missing information in data that varies over time. This method is frequently used with sequential data, such as sensor data, video, and so on. The task's purpose is to estimate information for the next time-stamp given a series of previous ones. One study creates a strategy for compressing high-dimensional data to low-dimensional latent space [@Oord2018]. To summarize the information from the latent embedding space, auto-regressive models were used. The latent representation $C t$ is then created, as seen in @fig:cpc.During the task of predicting future information, the future information and $C t$ are encoded into a compressed vector representation that keeps the mutual information separate from the original information. Although @fig:cpc shows a strategy for dealing with an audio signal, same method may also be used for dealing with movies, photos, or text, etc. [@Oord2018].

#### View Prediction

![An animation: a hand pours a drink from a can into a glass, filmed from the side; beside it, a robot arm that learned only by watching pours beads into a cup.](./10.gif "Representation from video frames."){#fig:tcn-views max=60%}

One recent study used a view prediction task on numerous views of the same video frame [@TCN2017]. The purpose of this study is to imitate people by watching humans from a third-person perspective without human-annotation labels. The authors suggest such an algorithm for learning representation and robotic behavior from unlabeled films captured from several perspectives (1st and 3rd person) (@fig:tcn-views). To imitate human behavior, an invariant representation that captures the interactions between the robot's hands or grippers and the environment around them, the item, and human body signal was necessary.

![Two cameras film a person pouring; frames of the same moment from both views are pulled together, a later frame is pushed away, and a robot arm copies the pour.](./10.jpg "Representation from video frames."){#fig:tcn}

@fig:tcn shows the model's use of Time-Contrast Network (TCN) to learn the difference between similar-looking images in various time steps (red rectangle, @fig:tcn) and the difference between different-looking images at the same time frame (in the blue rectangle, @fig:tcn). This information allows their algorithm to detect traits that change over time rather than across distinct views.

The representation is learnt from unlabeled information in task-related movies, whereas robotic behaviors (e.g. pouring) are taught by viewing a single third-person viewpoint exhibited by a human. The authors present a reward function that enables reinforcement learning for robots to achieve the aim of the task, which is realistic in the real world, over the development of TCN.
