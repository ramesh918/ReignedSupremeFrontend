import { FC, useState } from "react";
import { v4 as uuid } from "uuid";
import Quote from "./Quote";
import { Box, Button } from "@mui/material";
import KeyboardDoubleArrowDownIcon from "@mui/icons-material/KeyboardDoubleArrowDown";
import KeyboardDoubleArrowUpIcon from "@mui/icons-material/KeyboardDoubleArrowUp";
import jamesClear from "../../assets/images/James_Clear.jpg";
import CharlessDuhigg from "../../assets/images/Charles_Duhigg.jpg";
import DarrenHardy from "../../assets/images/Darren_Hardy.jpg"
import BJFogg from "../../assets/images/B_J_Fogg.jpg";
import GretchenRubin from "../../assets/images/Gretchen_Rubin.jpg"
import StephenCovey from "../../assets/images/Stephen_Covey.jpg"
const ReferneceBooks: FC = () => {
  const quotes = [
    {
      image: CharlessDuhigg,
      quote:
        "Change might not be fast and it isn't always easy. But with time and effort, almost any habit can be reshaped",
      book: "The Power of Habit",
      author: "Charles Duhigg",
    },
    {
      image: jamesClear,
      quote:
        "Never miss twice, If you miss one day, to get back on track as quickly as possible",
      book: "Atomic Habits",
      author: "James Clear",
    },
    {
        image: DarrenHardy,
        quote: `It's not the big things that add up in the end, 
        It's the hundreds of little things that separate the ordinary from the extraodinary`,
        book: "The Compound Effect",
        author: "Darren Hardy"
    },
    {
        image: BJFogg,
        quote: `Create a constellation of habits, tiny in size but big on impact`,
        book: "Tiny Habits",
        author: "B J Fogg"
    },
    {
        image:GretchenRubin,
        quote: `What you do every day matters more than what you do once in a while`,
        book : "Better Than Before",
        author: "Gretchen Rubin"
    },
    {
        image: StephenCovey,
        quote: "It's not what happens to us, but our response to what happen to us matters more",
        book : "The 7 Habits of Highly Effective People",
        author: "Stephen R. Covey"
    }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  const goToNextQuote = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % quotes.length);
  };

  const goToPreviousQuote = () => {
    setCurrentIndex(
      (prevIndex) => (prevIndex - 1 + quotes.length) % quotes.length
    );
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh"
      }}
    >
      <Button onClick={goToPreviousQuote}>
        <KeyboardDoubleArrowUpIcon />
      </Button>
      <Quote
        key={uuid()}
        image={quotes[currentIndex].image}
        quote={quotes[currentIndex].quote}
        book={quotes[currentIndex].book}
        author={quotes[currentIndex].author}
      />
      <Button onClick={goToNextQuote}>
        <KeyboardDoubleArrowDownIcon />
      </Button>
    </Box>
  );
};

export default ReferneceBooks;
