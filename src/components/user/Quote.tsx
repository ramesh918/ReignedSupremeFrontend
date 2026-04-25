import { FC } from "react";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardMedia from "@mui/material/CardMedia";
import Typography from "@mui/material/Typography";
import { Box, CardHeader } from "@mui/material";

type QuoteProps = {
  image: string;
  quote: string;
  book: string;
  author: string;

};

const Quote: FC<QuoteProps> = ({ image, quote, book, author }) => {
  return (
    <Card sx={{ display: "flex", width: "600px", border: "2px solid white"}}>
      <Box sx={{ flex: 4 }}>
        <CardMedia
          sx={{
            height: 200,
            width: "100%",
            objectFit: "scale-down",
            border: "1px solid #e0e0e0", // Example border style
            borderRadius: "3px", // Example border radius
          }}
          image={image}
          title="Role Model"
        />
      </Box>
      <Box sx={{ flex: 8, backgroundColor: "#12094f", color: "white"}}>
      <CardHeader title={book} />
      <CardContent sx={{ textAlign: 'center' }}>
        <Typography variant="caption" style={{fontStyle:"italic"}}>
          <b>{quote}</b>
        </Typography>
      </CardContent>
      <Typography variant="body2" style={{float:"right", fontStyle:"italic", marginRight:"2%"}}>
          {author}
        </Typography>
      </Box>
    </Card>
  );
};

export default Quote;
