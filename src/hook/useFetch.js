/* eslint-disable react-hooks/exhaustive-deps */
import axios from "axios";

import { useState } from "react";
import { useEffect } from "react";

const tmdbAccessToken = import.meta.env.VITE_TMDB_ACCESS_TOKEN?.trim();
const tmdbApiKey = import.meta.env.VITE_TMDB_API_KEY?.trim();

const authentication = {
  headers: {
    accept: "application/json",
    ...(tmdbAccessToken ? { Authorization: `Bearer ${tmdbAccessToken}` } : {}),
  },
  ...(!tmdbAccessToken && tmdbApiKey
    ? { params: { api_key: tmdbApiKey } }
    : {}),
};

const useFetch = (url) => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loadingPersentage, setLoadingPercentage] = useState(0);
  const [showPersentageBar, setShowPersentageBar] = useState(true);

  let timeout = null;

  const fetchData = async () => {
    setShowPersentageBar(true);
    let getData = null;

    // start loading persentage
    const progressBar = {
      process: 0,
      totalProcess: 100,
      remainderProcess: null,
      finished: null,
    };

    const loadingPersentageBar = setInterval(() => {
      progressBar.process++;
      setLoadingPercentage(progressBar.process);
    }, progressBar.process);
    // end loading persentage

    try {
      const response = await axios.get(url, authentication);
      getData = changeDataMax(response.data);
      setData(getData);
    } catch (error) {
      setError(error);
    } finally {
      clearInterval(loadingPersentageBar);
      progressBar.remainderProcess =
        progressBar.totalProcess - progressBar.process;
      progressBar.finished = progressBar.process + progressBar.remainderProcess;
      setLoadingPercentage(progressBar.finished);

      timeout = setTimeout(() => {
        setLoadingPercentage(0);
        setShowPersentageBar(false);
      }, 600);
    }
  };

  const changeDataMax = (data) => {
    if (data.total_pages > 500) {
      const newData = { ...data, total_pages: 500 };

      return newData;
    }

    return data;
  };

  useEffect(() => {
    fetchData();

    return () => {
      clearTimeout(timeout);
    };
  }, [url]);

  return {
    data,
    error,
    loadingPersentage,
    showPersentageBar,
    setData,
  };
};

export default useFetch;
