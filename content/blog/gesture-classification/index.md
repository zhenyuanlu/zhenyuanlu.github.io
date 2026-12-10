---
title: Wrist Motion and Hand Gesture Classification
description: PainAttnNet Model Extended Version on Motion Detection based on Signals.
date: 2023-05-16
topics: [signals, transformers]
cover: ./cover.webp
coverAlt: "A hand against a pale wall, turning at the wrist through a few gestures: a pinch, an open palm, a fist."
coverVideo: ./zl_motion.mp4
coverCaption: One example of how hand is moving - not relevant to the data.
listCover: ./zl_motion_short.webp
listFilm: ./zl_motion_short.mp4
bibliography: ./refs.bib
links:
  - { kind: code, href: "https://github.com/zhenyuanlu/WristMotion-Gesture-Detection" }
motif:   # the chapter picture: a wrist's signal
  - "..#.......#.."
  - ".#.#.....#.#."
  - "#...#...#...#"
  - ".....#.#....."
  - "......#......"
---

## Abstract

In this report, we adapt our previous work PainAttnNet model [@lu2023transformer], a novel transformer-encoder deep learning framework for classifying pain intensities using physiological signals. PainAttnNet model integrates convolutional networks to capture multimodal features, a squeeze-and-excitation residual network emphasizing interdependencies among relevant features, and a transformer encoder block for optimal feature extraction and temporal dependency analysis. Supplemental information and source code are available at: https://github.com/zhenyuanlu/WristMotion-Gesture-Detection

![Three 3D plots of the wrist’s rotation about x, y and z, one for each repetition of movement 0: each sweeps out a clearly different shape.](./quaternion.webp "The transformation of quaternion data to rotation objects: X,Y, Z. Three wrist motion patterns present in the chart. Left: repetition number 1 with movement 0. Middle: repetition number 2 with movement 0. Right: repetition number 3 with movement 0."){.full -}

## Exploration

The workflow is designed to handle multimodal data features such as timestamps, raw channel data, high-pass filtered channel data, quaternion, gyroscope, accelerometer data, body movement labels, and repetition numbers from Pison Wrist Motion Data (PWMD). 

![The raw channel-0 signal over about 1,000 time steps for wrist classes 1, 2 and 3, five body movements each: class 1 stays nearly flat, classes 2 and 3 swing much wider.](./raw.webp "Different repetition numbers of raw data during different body movements. Here we only show the channel 0 raw signal."){-}

A crucial step in our preprocessing pipeline was the standardization of sample lengths across the dataset. This was achieved by either truncating or padding the data samples to achieve a uniform target length (we used truncating for the experiment). In our procedure, the length of each sample was truncated upon on the minimum sample length 967 in the first step. While we also noticed that there is a couple timestamps of inactivity at the begining of each motion, we also tested on the length of 900. 

Next, we have implemented a strategy to segregate data based on body movement labels and repetition numbers. Each unique combination of body movement label and repetition number was treated as a separate subject, e.g. Standing 2 with repetition number 1 as one subject. In total we have 15 subjects from the original dataset. This approach lends itself to a more practical and realistic representation of the data. For instance, in a real-world scenario, a subject may perform different wrist motions with the different body movements. Therefore, the data should be treated as a collection of unique subjects, each with a distinct body movement label and repetition number. Whereas, we found out that the wrist motion classes are based on the repetition numbers, e.g. 1, 2, 3, as three different wrist classes repeatedly performed during different body movement. During the training, the dataset was split into $k$-fold cross validation, where $k$ is 5, each fold has three samples, each one has a unique body movement label with one unique repetition number.

![Three accuracy charts: 5 encoder layers reach 100% by epoch 60, 3 stay near 93%; segment lengths 967 and 900 both peak at 100%; 5 attention heads score 100%, 1 or 3 about 90%.](./results.webp "Left: the performance between the number of encoder layer - 5 and 3. Middle: the performance between different sample segmentation - minimum length 967 and arbitrary length 900. Right: the performance between different number of attention heads - 1,3, and 5."){.full -}

## Methodology

Please check out our previous work PainAttnNet model [@lu2023transformer] for more details.

## Experimental Results

In our experiment, we used the PWMD for modeling. This dataset consists of 17 columns provided in the dataset. 14 of them are features we used in our model for prediction of the repetition number (wrist motion), e.g. {1, 2, 3} among body movements. The results with different settings showed in above figure. We have the best performance with the following settings: 5 encoder layers, 5 attention heads, and minimum length 967. The performance is 100% accuracy, 100% macro F1, and 100% Cohen's Kappa.

:::appendix Acknowledgements
The wrist motion data is provided by Pison Technology.
:::
